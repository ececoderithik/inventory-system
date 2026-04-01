import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type Types } from 'mongoose';
import { User, type UserDocument, type UserRole } from './schemas/user.schema';

@Injectable()
export class UserRepository {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  async createUser(data: {
    email: string;
    password: string;
    role: UserRole;
    isActive?: boolean;
  }): Promise<UserDocument> {
    const created = new this.userModel(data);
    return created.save();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase().trim() }).exec();
  }

  async findById(id: string | Types.ObjectId): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async findAllActive(): Promise<
    Array<Pick<User, 'email' | 'role' | 'isActive'> & { _id: Types.ObjectId }>
  > {
    return this.userModel
      .find({ isActive: true })
      .select('_id email role isActive')
      .lean<{ _id: Types.ObjectId; email: string; role: UserRole; isActive: boolean }[]>()
      .exec();
  }
}
