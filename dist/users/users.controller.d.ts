/// <reference types="multer" />
import { createUserDto } from './DTO/createUsers.dto';
import { updateUserDto } from './DTO/updateUser.dto';
import { UsersService } from './users.service';
import { ChangePasswordDto } from './DTO/changePassword.dto';
import { ResetPasswordDto } from './DTO/resetPassword.dto';
import { ForgotPasswordDto } from './DTO/forgotPassword.dto';
import { CreateUserBusinessDto } from './DTO/createUserBusiness.dto';
import { UserType } from './types/user';
import { UpdateBusinessApprovalDto } from './DTO/updateUserBusiness.dto';
export declare class UsersController {
    private readonly UserService;
    constructor(UserService: UsersService);
    createUser(userData: createUserDto): Promise<createUserDto>;
    createUserSuperAdmin(userData: createUserDto): Promise<createUserDto>;
    findOne(id: string): Promise<any>;
    findById(id: string): Promise<any>;
    updateUser(email: string, updateData: Partial<updateUserDto>): Promise<updateUserDto>;
    findAll(): Promise<any>;
    findPaginated(page: string, limit: string): Promise<any>;
    deleteBusinessById(id: string): Promise<any>;
    deleteUser(email: string): Promise<any>;
    findByEmail(email: string): Promise<any>;
    approveUser(token: string, authorizationHeader: string): Promise<any>;
    changePassword(changePasswordData: ChangePasswordDto, user: UserType): Promise<any>;
    forgotPassword(ForgotPasswordData: ForgotPasswordDto): Promise<any>;
    resetPassword(resetPasswordData: ResetPasswordDto): Promise<any>;
    createBusiness(businessData: CreateUserBusinessDto, user: UserType): Promise<any>;
    uploadBusinessImages(images: Express.Multer.File[], user: UserType): Promise<any>;
    deleteBusinessImages(user: UserType): Promise<any>;
    updateBusiness(businessData: Partial<CreateUserBusinessDto>, user: UserType): Promise<any>;
    getBusiness(user: UserType): Promise<any>;
    getAllBusiness(): Promise<any>;
    attachSupplierToUser(supplierId: string, userId: string): Promise<any>;
    detachSupplierFromUser(supplierId: string, userId: string): Promise<any>;
    approveBusinessById(id: string, approvalData: UpdateBusinessApprovalDto): Promise<any>;
}
