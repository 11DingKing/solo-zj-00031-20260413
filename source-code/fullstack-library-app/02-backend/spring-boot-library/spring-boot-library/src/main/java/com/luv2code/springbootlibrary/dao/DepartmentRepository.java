package com.luv2code.springbootlibrary.dao;

import com.luv2code.springbootlibrary.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Optional;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
    
    Optional<Department> findByName(@RequestParam("name") String name);
}
