package com.tms.system.system.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.util.CollectionUtils;
import com.tms.common.constant.Constants;
import com.tms.common.constant.UserConstants;
import com.tms.system.system.domain.vo.SysRoleVo;
import com.tms.system.system.domain.vo.SysUserVo;
import com.tms.common.utils.StringUtils;
import com.tms.system.system.mapper.SysMenuMapper;

/**
 * User permission handler
 *
 * @author tms
 */
@Component
public class SysPermissionService {
    @Autowired
    private ISysRoleService roleService;

    @Autowired
    private ISysMenuService menuService;

    @Autowired
    private SysMenuMapper menuMapper;

    /**
     * 获取角色权限
     */
    public Set<String> getRolePermission(SysUserVo user) {
        Set<String> roles = new HashSet<String>();
        if (user.isAdmin()) {
            roles.add(Constants.SUPER_ADMIN);
        } else {
            roles.addAll(roleService.selectRolePermissionByUserId(user.getUserId()));
        }
        return roles;
    }

    /**
     * 获取菜单权限
     */
    public Set<String> getMenuPermission(SysUserVo user) {
        Set<String> perms = new HashSet<String>();
        if (user.isAdmin()) {
            // 超级管理员同时带上具体按钮标识，前端按精确权限值判断
            perms.addAll(menuService.selectMenuPerms());
        } else {
            List<SysRoleVo> roles = user.getRoles();
            if (!CollectionUtils.isEmpty(roles)) {
                List<Long> roleIds = new ArrayList<>();
                List<SysRoleVo> normalRoles = new ArrayList<>();
                for (SysRoleVo role : roles) {
                    if (StringUtils.equals(role.getStatus(), UserConstants.ROLE_NORMAL) && !role.isAdmin()
                            && role.getRoleId() != null) {
                        roleIds.add(role.getRoleId());
                        normalRoles.add(role);
                    }
                }
                if (!roleIds.isEmpty()) {
                    Map<Long, Set<String>> permsByRole = loadPermsByRoleIds(roleIds);
                    for (SysRoleVo role : normalRoles) {
                        Set<String> rolePerms = permsByRole.getOrDefault(role.getRoleId(), new HashSet<>());
                        role.setPermissions(rolePerms);
                        perms.addAll(rolePerms);
                    }
                }
            } else {
                perms.addAll(menuService.selectMenuPermsByUserId(user.getUserId()));
            }
        }
        return perms;
    }

    /** 一次查出多角色权限并按 roleId 分组 */
    private Map<Long, Set<String>> loadPermsByRoleIds(List<Long> roleIds) {
        Map<Long, Set<String>> permsByRole = new HashMap<>();
        List<Map<String, Object>> rows = menuMapper.selectMenuPermsByRoleIds(roleIds);
        if (CollectionUtils.isEmpty(rows)) {
            return permsByRole;
        }
        for (Map<String, Object> row : rows) {
            Object roleIdObj = row.get("roleId");
            if (roleIdObj == null) {
                roleIdObj = row.get("ROLEID");
            }
            Object permsObj = row.get("perms");
            if (permsObj == null) {
                permsObj = row.get("PERMS");
            }
            if (roleIdObj == null || permsObj == null) {
                continue;
            }
            Long roleId = Long.valueOf(String.valueOf(roleIdObj));
            String perm = String.valueOf(permsObj);
            if (StringUtils.isEmpty(perm)) {
                continue;
            }
            Set<String> set = permsByRole.computeIfAbsent(roleId, id -> new HashSet<>());
            set.addAll(Arrays.asList(perm.trim().split(",")));
        }
        return permsByRole;
    }
}
