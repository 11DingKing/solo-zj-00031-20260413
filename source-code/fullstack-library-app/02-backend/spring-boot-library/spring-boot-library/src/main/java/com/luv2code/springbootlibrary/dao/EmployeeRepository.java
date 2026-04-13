package com.luv2code.springbootlibrary.dao;

import com.luv2code.springbootlibrary.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

public interface EmployeeRepository extends JpaRepository<Employee, Long>, JpaSpecificationExecutor<Employee> {
    
    List<Employee> findByDepartmentId(@RequestParam("departmentId") Long departmentId);
    
    boolean existsByDepartmentId(@RequestParam("departmentId") Long departmentId);
}
