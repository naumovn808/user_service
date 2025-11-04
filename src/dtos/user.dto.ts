import { User, UserRole, Status } from '@prisma/client';

export class UserDto {
  id: string;
  email: string;
  fio: string;
  role: UserRole;
  status: Status;
  dob: Date;

  constructor(model: User) {
    this.id = model.id;
    this.email = model.email;
    this.fio = model.fio;
    this.role = model.role;
    this.status = model.status;
    this.dob = model.dob;
  }
}