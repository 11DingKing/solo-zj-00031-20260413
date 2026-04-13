import { useEffect, useState } from "react";
import DepartmentModel from "../../models/DepartmentModel";
import { SpinnerLoading } from "../Utils/SpinnerLoading";

export const DepartmentPage = () => {
  const [departments, setDepartments] = useState<DepartmentModel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [httpError, setHttpError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingDepartment, setEditingDepartment] =
    useState<DepartmentModel | null>(null);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchDepartments = async () => {
    setIsLoading(true);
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
      setHttpError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      let response;
      if (editingDepartment) {
        response = await fetch(
          `http://localhost:8080/api/departments/${editingDepartment.id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
          },
        );
      } else {
        response = await fetch("http://localhost:8080/api/departments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      }

      if (response.status === 409) {
        setErrorMessage("Department name already exists");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to save department");
      }

      setSuccessMessage(
        editingDepartment
          ? "Department updated successfully"
          : "Department created successfully",
      );
      setShowForm(false);
      setEditingDepartment(null);
      setFormData({ name: "", description: "" });
      fetchDepartments();
    } catch (error: any) {
      setErrorMessage(error.message);
    }
  };

  const handleEdit = (department: DepartmentModel) => {
    setEditingDepartment(department);
    setFormData({
      name: department.name,
      description: department.description || "",
    });
    setShowForm(true);
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this department?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/departments/${id}`,
        {
          method: "DELETE",
        },
      );

      if (response.status === 409) {
        setErrorMessage(
          "Cannot delete department: there are employees in this department",
        );
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to delete department");
      }

      setSuccessMessage("Department deleted successfully");
      fetchDepartments();
    } catch (error: any) {
      setErrorMessage(error.message);
    }
  };

  const handleAddNew = () => {
    setEditingDepartment(null);
    setFormData({ name: "", description: "" });
    setShowForm(true);
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingDepartment(null);
    setFormData({ name: "", description: "" });
    setErrorMessage(null);
  };

  if (isLoading) {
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
        <h2>Department Management</h2>
        {!showForm && (
          <button className="btn btn-primary" onClick={handleAddNew}>
            Add New Department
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
            <h5>
              {editingDepartment ? "Edit Department" : "Add New Department"}
            </h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="name" className="form-label">
                  Department Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="description" className="form-label">
                  Description
                </label>
                <textarea
                  className="form-control"
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                />
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary">
                  {editingDepartment ? "Update" : "Create"}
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

      {departments.length > 0 ? (
        <div className="table-responsive">
          <table className="table table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((dept) => (
                <tr key={dept.id}>
                  <td>{dept.id}</td>
                  <td>{dept.name}</td>
                  <td>{dept.description || "-"}</td>
                  <td>
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleEdit(dept)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(dept.id)}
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
      ) : (
        <div className="text-center m-5">
          <h5>
            No departments found. Click "Add New Department" to create one.
          </h5>
        </div>
      )}
    </div>
  );
};
