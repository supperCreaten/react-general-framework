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
 * 用户权限处理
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
     * 获取用户角色权限标识集合
     *
     * @param user 用户信息
     * @return 角色权限标识集合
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
     * 获取用户菜单权限标识集合
     * <p>超级管理员返回全部菜单权限标识；普通用户按有效角色批量查询权限并回填到角色对象。</p>
     *
     * @param user 用户信息
     * @return 菜单权限标识集合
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

    /**
     * 按角色 ID 批量查询菜单权限并按角色分组
     *
     * @param roleIds 角色 ID 列表
     * @return 角色 ID 到权限标识集合的映射
     */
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
