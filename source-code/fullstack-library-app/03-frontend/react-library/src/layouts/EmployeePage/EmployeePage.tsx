import { useEffect, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import EmployeeModel from "../../models/EmployeeModel";
import DepartmentModel from "../../models/DepartmentModel";
import { SpinnerLoading } from "../Utils/SpinnerLoading";
import { Pagination } from "../Utils/Pagination";

export const EmployeePage = () => {
  const history = useHistory();
  const location = useLocation();

  const [employees, setEmployees] = useState<EmployeeModel[]>([]);
  const [departments, setDepartments] = useState<DepartmentModel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(true);
  const [httpError, setHttpError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [employeesPerPage] = useState(10);
  const [totalAmountOfEmployees, setTotalAmountOfEmployees] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [selectedDepartmentId, setSelectedDepartmentId] = useState<
    number | null
  >(null);
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<EmployeeModel | null>(
    null,
  );

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    position: "",
    departmentId: "",
  });

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const deptId = params.get("departmentId");
    if (deptId) {
      setSelectedDepartmentId(parseInt(deptId));
    }
  }, [location.search]);

  const fetchDepartments = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/departments");
      if (!response.ok) {
        throw new Error("Failed to fetch departments");
      }
      const data = await response.json();
      const loadedDepartments: DepartmentModel[] = data.map((item: any) => ({
        id: item.id,
        name: item.name,
        description: item.description,
      }));
      setDepartments(loadedDepartments);
    } catch (error: any) {
      console.error("Error fetching departments:", error);
    } finally {
      setIsLoadingDepartments(false);
    }
  };

  const fetchEmployees = async () => {
    setIsLoading(true);
    try {
      let url = `http://localhost:8080/api/employees?page=${currentPage - 1}&size=${employeesPerPage}`;

      if (selectedDepartmentId !== null) {
        url += `&departmentId=${selectedDepartmentId}`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to fetch employees");
      }
      const responseJson = await response.json();

      const responseData = responseJson.content || [];

      setTotalAmountOfEmployees(responseJson.totalElements || 0);
      setTotalPages(responseJson.totalPages || 0);

      const loadedEmployees: EmployeeModel[] = responseData.map(
        (item: any) => ({
          id: item.id,
          firstName: item.firstName,
          lastName: item.lastName,
          email: item.email,
          phone: item.phone,
          position: item.position,
          department: item.department,
        }),
      );

      setEmployees(loadedEmployees);
    } catch (error: any) {
      setHttpError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [currentPage, selectedDepartmentId]);

  const handleDepartmentFilterChange = (deptId: number | null) => {
    setSelectedDepartmentId(deptId);
    setCurrentPage(1);

    if (deptId !== null) {
      history.push(`/employees?departmentId=${deptId}`);
    } else {
      history.push("/employees");
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!formData.departmentId) {
      setErrorMessage("Please select a department");
      return;
    }

    const selectedDept = departments.find(
      (d) => d.id === parseInt(formData.departmentId),
    );
    if (!selectedDept) {
      setErrorMessage("Invalid department selected");
      return;
    }

    const employeeData = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone || null,
      position: formData.position || null,
      department: selectedDept,
    };

    try {
      let response;
      if (editingEmployee) {
        response = await fetch(
          `http://localhost:8080/api/employees/${editingEmployee.id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(employeeData),
          },
        );
      } else {
        response = await fetch("http://localhost:8080/api/employees", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(employeeData),
        });
      }

      if (!response.ok) {
        throw new Error("Failed to save employee");
      }

      setSuccessMessage(
        editingEmployee
          ? "Employee updated successfully"
          : "Employee created successfully",
      );
      setShowForm(false);
      setEditingEmployee(null);
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        position: "",
        departmentId: "",
      });
      fetchEmployees();
    } catch (error: any) {
      setErrorMessage(error.message);
    }
  };

  const handleEdit = (employee: EmployeeModel) => {
    setEditingEmployee(employee);
    setFormData({
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      phone: employee.phone || "",
      position: employee.position || "",
      departmentId: employee.department.id.toString(),
    });
    setShowForm(true);
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/employees/${id}`,
        {
          method: "DELETE",
        },
      );

      if (!response.ok) {
        throw new Error("Failed to delete employee");
      }

      setSuccessMessage("Employee deleted successfully");
      fetchEmployees();
    } catch (error: any) {
      setErrorMessage(error.message);
    }
  };

  const handleAddNew = () => {
    setEditingEmployee(null);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      position: "",
      departmentId: "",
    });
    setShowForm(true);
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingEmployee(null);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      position: "",
      departmentId: "",
    });
    setErrorMessage(null);
  };

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  if (isLoading && isLoadingDepartments) {
    return <SpinnerLoading />;
  }

  if (httpError) {
    return (
      <div className="container m-5">
        <p className="text-danger">{httpError}</p>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Employee Management</h2>
        {!showForm && (
          <button className="btn btn-primary" onClick={handleAddNew}>
            Add New Employee
          </button>
        )}
      </div>

      {successMessage && (
        <div
          className="alert alert-success alert-dismissible fade show"
          role="alert"
        >
          {successMessage}
          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccessMessage(null)}
          ></button>
        </div>
      )}

      {errorMessage && (
        <div
          className="alert alert-danger alert-dismissible fade show"
          role="alert"
        >
          {errorMessage}
          <button
            type="button"
            className="btn-close"
            onClick={() => setErrorMessage(null)}
          ></button>
        </div>
      )}

      {showForm && (
        <div className="card mb-4">
          <div className="card-header">
            <h5>{editingEmployee ? "Edit Employee" : "Add New Employee"}</h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="firstName" className="form-label">
                    First Name <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="lastName" className="form-label">
                    Last Name <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="email" className="form-label">
                    Email <span className="text-danger">*</span>
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="phone" className="form-label">
                    Phone
                  </label>
                  <input
                    type="tel"
                    className="form-control"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="position" className="form-label">
                    Position
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="position"
                    name="position"
                    value={formData.position}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="departmentId" className="form-label">
                    Department <span className="text-danger">*</span>
                  </label>
                  <select
                    className="form-select"
                    id="departmentId"
                    name="departmentId"
                    value={formData.departmentId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">-- Select Department --</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary">
                  {editingEmployee ? "Update" : "Create"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {!showForm && (
        <>
          <div className="card mb-4">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-3">
                  <label className="form-label fw-bold">
                    Filter by Department:
                  </label>
                </div>
                <div className="col-md-6">
                  <select
                    className="form-select"
                    value={selectedDepartmentId?.toString() || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      handleDepartmentFilterChange(
                        value ? parseInt(value) : null,
                      );
                    }}
                  >
                    <option value="">All Departments</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {totalAmountOfEmployees > 0 ? (
            <>
              <div className="mb-3">
                <h5>Number of results: ({totalAmountOfEmployees})</h5>
              </div>

              <div className="table-responsive">
                <table className="table table-striped table-hover">
                  <thead className="table-dark">
                    <tr>
                      <th>ID</th>
                      <th>First Name</th>
                      <th>Last Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Position</th>
                      <th>Department</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((employee) => (
                      <tr key={employee.id}>
                        <td>{employee.id}</td>
                        <td>{employee.firstName}</td>
                        <td>{employee.lastName}</td>
                        <td>{employee.email}</td>
                        <td>{employee.phone || "-"}</td>
                        <td>{employee.position || "-"}</td>
                        <td>
                          <span className="badge bg-secondary">
                            {employee.department.name}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleEdit(employee)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(employee.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  paginate={paginate}
                />
              )}
            </>
          ) : (
            <div className="text-center m-5">
              <h5>No employees found.</h5>
              {departments.length === 0 && (
                <p className="text-muted mt-2">
                  Please create departments first before adding employees.
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
