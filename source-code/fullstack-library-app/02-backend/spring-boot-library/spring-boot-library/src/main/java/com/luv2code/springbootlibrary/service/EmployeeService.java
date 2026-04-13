package com.luv2code.springbootlibrary.service;

import com.luv2code.springbootlibrary.dao.EmployeeRepository;
import com.luv2code.springbootlibrary.entity.Employee;
import com.luv2code.springbootlibrary.specification.EmployeeSpecification;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class EmployeeService {

    private EmployeeRepository employeeRepository;

    @Autowired
    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    public List<Employee> findAll() {
        return employeeRepository.findAll();
    }

    public Page<Employee> findAll(Pageable pageable) {
        return employeeRepository.findAll(pageable);
    }

    public Page<Employee> findByDepartment(Long departmentId, Pageable pageable) {
        Specification<Employee> spec = EmployeeSpecification.hasDepartment(departmentId);
        return employeeRepository.findAll(spec, pageable);
    }

    public Page<Employee> findByCriteria(Long departmentId, String firstName, String lastName, Pageable pageable) {
        Specification<Employee> spec = Specification.where(EmployeeSpecification.hasDepartment(departmentId))
                .and(EmployeeSpecification.hasFirstName(firstName))
                .and(EmployeeSpecification.hasLastName(lastName));
        return employeeRepository.findAll(spec, pageable);
    }

    public Optional<Employee> findById(Long id) {
        return employeeRepository.findById(id);
    }

    public Employee save(Employee employee) {
        return employeeRepository.save(employee);
    }

    public void deleteById(Long id) {
        employeeRepository.deleteById(id);
    }

    public List<Employee> findByDepartmentId(Long departmentId) {
        return employeeRepository.findByDepartmentId(departmentId);
    }
}
