import DepartmentModel from "./DepartmentModel";

class EmployeeModel {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  position?: string;
  department: DepartmentModel;

  constructor(
    id: number,
    firstName: string,
    lastName: string,
    email: string,
    department: DepartmentModel,
    phone?: string,
    position?: string,
  ) {
    this.id = id;
    this.firstName = firstName;
    this.lastName = lastName;
    this.email = email;
    this.phone = phone;
    this.position = position;
    this.department = department;
  }
}

export default EmployeeModel;
