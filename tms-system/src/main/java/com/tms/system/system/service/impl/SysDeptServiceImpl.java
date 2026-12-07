package com.tms.system.system.service.impl;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.tms.common.constant.UserConstants;
import com.tms.common.core.domain.TreeSelect;
import com.tms.common.exception.ServiceException;
import com.tms.common.utils.StringUtils;
import com.tms.system.system.domain.dto.SysDeptQuery;
import com.tms.system.system.domain.dto.SysDeptSaveReq;
import com.tms.system.system.domain.vo.SysDeptVo;
import com.tms.system.system.mapper.SysDeptMapper;
import com.tms.system.system.service.ISysDeptService;

/**
 * 部门管理 服务实现
 *
 * @author tms
 */
@Service
public class SysDeptServiceImpl implements ISysDeptService {
    public static final Long DEPT_ROOT_ID = 0L;

    @Autowired
    private SysDeptMapper deptMapper;

    /**
     * 查询部门管理数据
     *
     * @param query 部门查询条件
     * @return 部门列表
     */
    @Override
    public List<SysDeptVo> selectDeptList(SysDeptQuery query) {
        return deptMapper.selectDeptList(query == null ? new SysDeptQuery() : query);
    }

    /**
     * 查询部门树结构信息
     *
     * @param depts 部门列表
     * @return 部门树结构列表
     */
    @Override
    public List<SysDeptVo> buildDeptTree(List<SysDeptVo> depts) {
        if (depts == null || depts.isEmpty()) {
            return depts == null ? new ArrayList<>() : depts;
        }
        Set<Long> deptIds = new HashSet<>();
        for (SysDeptVo dept : depts) {
            if (dept != null && dept.getDeptId() != null) {
                deptIds.add(dept.getDeptId());
            }
        }
        Map<Long, List<SysDeptVo>> childMap = new HashMap<>();
        List<SysDeptVo> roots = new ArrayList<>();
        for (SysDeptVo dept : depts) {
            if (dept == null || dept.getDeptId() == null) {
                continue;
            }
            Long parentId = dept.getParentId();
            if (parentId != null && deptIds.contains(parentId)) {
                childMap.computeIfAbsent(parentId, id -> new ArrayList<>()).add(dept);
            } else {
                roots.add(dept);
            }
        }
        if (roots.isEmpty()) {
            return depts;
        }
        Set<Long> visited = new HashSet<>();
        for (SysDeptVo root : roots) {
            attachChildDepts(childMap, root, visited);
        }
        return roots;
    }

    /**
     * 构建前端所需要下拉树结构
     *
     * @param depts 部门列表
     * @return 下拉树结构列表
     */
    @Override
    public List<TreeSelect> buildDeptTreeSelect(List<SysDeptVo> depts) {
        List<SysDeptVo> deptTrees = buildDeptTree(depts);
        return deptTrees.stream().map(this::toTreeSelect).collect(Collectors.toList());
    }

    /**
     * 根据部门ID查询信息
     *
     * @param deptId 部门ID
     * @return 部门信息
     */
    @Override
    public SysDeptVo selectDeptById(Long deptId) {
        return deptMapper.selectDeptById(deptId);
    }

    /**
     * 是否存在部门子节点
     *
     * @param deptId 部门ID
     * @return 结果 true 存在 false 不存在
     */
    @Override
    public boolean hasChildByDeptId(Long deptId) {
        return deptMapper.hasChildByDeptId(deptId) > 0;
    }

    /**
     * 校验部门名称是否唯一
     *
     * @param dept 部门保存参数
     * @return 结果
     */
    @Override
    public boolean checkDeptNameUnique(SysDeptSaveReq dept) {
        long deptId = StringUtils.isNull(dept.getDeptId()) ? -1L : dept.getDeptId();
        Long parentId = dept.getParentId() == null ? DEPT_ROOT_ID : dept.getParentId();
        SysDeptVo info = deptMapper.checkDeptNameUnique(dept.getDeptName(), parentId);
        if (StringUtils.isNotNull(info) && info.getDeptId() != deptId) {
            return UserConstants.NOT_UNIQUE;
        }
        return UserConstants.UNIQUE;
    }

    /**
     * 新增保存部门信息
     *
     * @param dept 部门保存参数
     * @return 结果
     */
    @Override
    public int insertDept(SysDeptSaveReq dept) {
        if (dept.getParentId() == null) {
            dept.setParentId(DEPT_ROOT_ID);
        }
        if (DEPT_ROOT_ID.equals(dept.getParentId())) {
            dept.setAncestors("0");
        } else {
            SysDeptVo parent = deptMapper.selectDeptById(dept.getParentId());
            if (parent == null || UserConstants.DEL_DELETED.equals(parent.getIsDel())) {
                throw new ServiceException("上级部门不存在");
            }
            if (!UserConstants.NORMAL.equals(parent.getStatus())) {
                throw new ServiceException("部门停用，不允许新增");
            }
            dept.setAncestors(parent.getAncestors() + "," + parent.getDeptId());
        }
        if (StringUtils.isEmpty(dept.getStatus())) {
            dept.setStatus(UserConstants.NORMAL);
        }
        return deptMapper.insertDept(dept);
    }

    /**
     * 修改保存部门信息
     *
     * @param dept 部门保存参数
     * @return 结果
     */
    @Override
    public int updateDept(SysDeptSaveReq dept) {
        if (dept.getParentId() == null) {
            dept.setParentId(DEPT_ROOT_ID);
        }
        SysDeptVo newParentDept = DEPT_ROOT_ID.equals(dept.getParentId())
                ? null
                : deptMapper.selectDeptById(dept.getParentId());
        SysDeptVo oldDept = deptMapper.selectDeptById(dept.getDeptId());
        if (StringUtils.isNotNull(oldDept)) {
            String newAncestors = newParentDept == null
                    ? "0"
                    : newParentDept.getAncestors() + "," + newParentDept.getDeptId();
            String oldAncestors = oldDept.getAncestors();
            dept.setAncestors(newAncestors);
            updateDeptChildren(dept.getDeptId(), newAncestors, oldAncestors);
        }
        int result = deptMapper.updateDept(dept);
        if (UserConstants.NORMAL.equals(dept.getStatus()) && StringUtils.isNotEmpty(dept.getAncestors())
                && !StringUtils.equals("0", dept.getAncestors())) {
            updateParentDeptStatusNormal(dept);
        }
        return result;
    }

    /**
     * 根据祖先链将上级部门状态置为正常
     *
     * @param dept 当前部门保存参数（含 ancestors）
     */
    private void updateParentDeptStatusNormal(SysDeptSaveReq dept) {
        String ancestors = dept.getAncestors();
        if (StringUtils.isEmpty(ancestors)) {
            return;
        }
        String[] parts = ancestors.split(",");
        Long[] deptIds = new Long[parts.length];
        for (int i = 0; i < parts.length; i++) {
            deptIds[i] = Long.valueOf(parts[i].trim());
        }
        deptMapper.updateDeptStatusNormal(deptIds);
    }

    /**
     * 当部门祖先链变更时，批量更新其所有子部门的 ancestors 字段
     *
     * @param deptId        部门 ID
     * @param newAncestors  新的祖先链
     * @param oldAncestors  旧的祖先链（用于替换）
     */
    public void updateDeptChildren(Long deptId, String newAncestors, String oldAncestors) {
        List<SysDeptVo> children = deptMapper.selectChildrenDeptById(deptId);
        List<SysDeptSaveReq> updates = new ArrayList<>();
        for (SysDeptVo child : children) {
            SysDeptSaveReq item = new SysDeptSaveReq();
            item.setDeptId(child.getDeptId());
            item.setAncestors(child.getAncestors().replaceFirst(oldAncestors, newAncestors));
            updates.add(item);
        }
        if (!updates.isEmpty()) {
            deptMapper.updateDeptChildren(updates);
        }
    }

    /**
     * 删除部门管理信息
     *
     * @param deptId 部门ID
     * @return 结果
     */
    @Override
    public int deleteDeptById(Long deptId) {
        return deptMapper.deleteDeptById(deptId);
    }

    /**
     * 部门 VO 转下拉树节点
     *
     * @param dept 部门信息
     * @return 下拉树节点
     */
    private TreeSelect toTreeSelect(SysDeptVo dept) {
        TreeSelect node = new TreeSelect();
        node.setId(dept.getDeptId());
        node.setLabel(dept.getDeptName());
        node.setDisabled("1".equals(dept.getStatus()));
        List<SysDeptVo> children = dept.getChildren();
        if (children != null && !children.isEmpty()) {
            node.setChildren(children.stream().map(this::toTreeSelect).collect(Collectors.toList()));
        }
        return node;
    }

    /**
     * 递归挂载子部门，防止环路重复访问
     *
     * @param childMap 父部门 ID 到子部门列表的映射
     * @param dept     当前部门节点
     * @param visited  已访问的部门 ID 集合
     */
    private void attachChildDepts(Map<Long, List<SysDeptVo>> childMap, SysDeptVo dept, Set<Long> visited) {
        if (dept.getDeptId() == null || !visited.add(dept.getDeptId())) {
            return;
        }
        List<SysDeptVo> children = childMap.get(dept.getDeptId());
        if (children == null || children.isEmpty()) {
            dept.setChildren(null);
            return;
        }
        dept.setChildren(children);
        for (SysDeptVo child : children) {
            attachChildDepts(childMap, child, visited);
        }
    }
}

