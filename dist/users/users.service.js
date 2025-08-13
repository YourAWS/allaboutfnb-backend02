"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt = require("bcrypt");
const uuid_1 = require("uuid");
const users_schema_1 = require("./users.schema");
const s3_service_1 = require("../s3/s3.service");
const mail_service_1 = require("../mail/mail.service");
const usersForgot_schema_1 = require("./usersForgot.schema");
const usersBusiness_schema_1 = require("./usersBusiness.schema");
const supplier_service_1 = require("../supplier/supplier.service");
const role_enum_1 = require("../auth/role.enum");
let UsersService = class UsersService {
    constructor(userModel, userForgotModel, userBusinessModel, supplierService, s3Service, mailService) {
        this.userModel = userModel;
        this.userForgotModel = userForgotModel;
        this.userBusinessModel = userBusinessModel;
        this.supplierService = supplierService;
        this.s3Service = s3Service;
        this.mailService = mailService;
    }
    async createUser(createUserDto) {
        const userExists = await this.findOne(createUserDto === null || createUserDto === void 0 ? void 0 : createUserDto.username);
        if (userExists) {
            throw new common_1.HttpException('Account already exists', common_1.HttpStatus.BAD_REQUEST);
        }
        const salt = await bcrypt.genSalt();
        createUserDto.password = await bcrypt.hash(createUserDto.password, salt);
        const token = (0, uuid_1.v4)();
        const approvalTokenURL = `${createUserDto === null || createUserDto === void 0 ? void 0 : createUserDto.origin}/api/approveUser/${token}`;
        createUserDto.approvalToken = token;
        createUserDto.approvalTokenURL = approvalTokenURL;
        const createUser = await new this.userModel(createUserDto);
        await this.mailService.sendUserConfirmation(createUser, approvalTokenURL);
        return createUser.save();
    }
    async findOne(username, selectPassword = false) {
        try {
            if (selectPassword) {
                return this.userModel
                    .findOne({ username: username })
                    .select('+password')
                    .exec();
            }
            return this.userModel.findOne({ username: username }).exec();
        }
        catch (error) {
            console.error('Error fetching user:', error);
            return null;
        }
    }
    async findById(id) {
        try {
            return this.userModel.findById(id);
        }
        catch (error) {
            console.error('Error fetching user:', error);
        }
    }
    async updateUser(email, updateData) {
        const allowedFields = [
            'firstName',
            'lastName',
            'phoneNumber',
            'country',
            'city',
            'streetAddress',
            'postalCode',
        ];
        const filteredData = Object.keys(updateData)
            .filter((key) => allowedFields.includes(key))
            .reduce((obj, key) => {
            obj[key] = updateData[key];
            return obj;
        }, {});
        const userUpdate = await this.userModel
            .findOneAndUpdate({ username: email }, { $set: filteredData }, { new: true })
            .select('-password');
        return userUpdate;
    }
    async findAll() {
        return this.userModel.find().sort({ createdAt: -1 }).select('-password');
    }
    async findByEmail(email) {
        const user = await this.userModel.findOne({ username: email });
        if (!user) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        return user;
    }
    async findPaginated(page, limit) {
        const skip = (page - 1) * limit;
        return this.userModel
            .find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .select('-password');
    }
    async deleteUser(email) {
        const user = await this.userModel.findOne({ username: email });
        if (!user) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        await this.userBusinessModel.deleteOne({ user: user._id });
        return this.userModel.findOneAndDelete({ username: email });
    }
    async approveUser(token, authorizationHeader) {
        const bearerToken = authorizationHeader === null || authorizationHeader === void 0 ? void 0 : authorizationHeader.split(' ')[1];
        if (!bearerToken || bearerToken !== process.env.BACKEND_API_KEY) {
            throw new common_1.HttpException('Unauthorized', common_1.HttpStatus.UNAUTHORIZED);
        }
        const user = await this.userModel.findOne({ approvalToken: token });
        if (!user) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        if (user.isApproved) {
            throw new common_1.HttpException('User already approved', common_1.HttpStatus.OK);
        }
        user.isApproved = true;
        return user.save();
    }
    async changePassword(ChangePasswordDto, user) {
        const { oldPassword, newPassword, newPasswordConfirm } = ChangePasswordDto;
        const existingUser = await this.userModel
            .findOne({ username: user.username })
            .select('+password');
        if (!existingUser) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        const isMatch = await bcrypt.compare(oldPassword, existingUser.password);
        if (!isMatch) {
            throw new common_1.HttpException('Old password is incorrect', common_1.HttpStatus.BAD_REQUEST);
        }
        if (newPassword !== newPasswordConfirm) {
            throw new common_1.HttpException('New passwords do not match', common_1.HttpStatus.BAD_REQUEST);
        }
        const salt = await bcrypt.genSalt();
        const hashedNewPassword = await bcrypt.hash(newPassword, salt);
        existingUser.password = hashedNewPassword;
        await existingUser.save();
        return 'Password changed successfully';
    }
    async forgotPassword(ForgotPasswordDto) {
        const { email } = ForgotPasswordDto;
        const user = await this.userModel.findOne({ username: email });
        if (!user) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        const token = (0, uuid_1.v4)();
        const tokenURL = `${process.env.FRONTEND_URL}/en/reset-password?token=${token}`;
        await new this.userForgotModel({
            email,
            token,
            tokenURL,
        }).save();
        await this.mailService.sendPasswordReset(user, tokenURL);
        return 'Reset Token has been generated and sent to the E-mail.';
    }
    async resetPassword(resetPasswordDto) {
        const { token, newPassword } = resetPasswordDto;
        const userForgot = await this.userForgotModel.findOne({ token });
        if (!userForgot) {
            throw new common_1.HttpException('Token not found', common_1.HttpStatus.NOT_FOUND);
        }
        if (userForgot.isUsed) {
            throw new common_1.HttpException('Token already used', common_1.HttpStatus.BAD_REQUEST);
        }
        const user = await this.userModel.findOne({
            username: userForgot.email,
        });
        if (!user) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        const salt = await bcrypt.genSalt();
        const hashedNewPassword = await bcrypt.hash(newPassword, salt);
        user.password = hashedNewPassword;
        await user.save();
        userForgot.isUsed = true;
        await userForgot.save();
        return 'Password reset successfully';
    }
    async createBusiness(businessData, user) {
        if (!user) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        const existingBusiness = await this.userBusinessModel
            .findOne({ user: user._id })
            .exec();
        if (existingBusiness) {
            Object.assign(existingBusiness, businessData);
            await existingBusiness.save();
            return existingBusiness;
        }
        else {
            const business = new this.userBusinessModel(businessData);
            business.user = user._id;
            business.isApproved = false;
            await business.save();
            await this.notifySuperAdminsAboutNewBusiness(business, user);
            return business;
        }
    }
    async notifySuperAdminsAboutNewBusiness(business, user) {
        const superAdmins = await this.userModel.find({
            role: role_enum_1.ROLES.SUPER_ADMIN,
        });
        const emails = superAdmins.map((admin) => admin.username);
        for (const email of emails) {
            this.mailService.sendBusinessCreatedToSuperAdmin({
                businessName: business.name,
                superAdminEmail: email,
                userEmail: user.username,
            });
        }
    }
    async uploadBusinessImages(images, user) {
        const foundUser = await this.userModel.findById(user._id).exec();
        if (!foundUser) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        if (!images || images.length === 0) {
            throw new common_1.HttpException('No images provided', common_1.HttpStatus.BAD_REQUEST);
        }
        const existingBusiness = await this.userBusinessModel
            .findOne({ user: user._id })
            .exec();
        if (!existingBusiness) {
            throw new common_1.HttpException('User does not have a business account', common_1.HttpStatus.NOT_FOUND);
        }
        const imageUrls = await this.s3Service.uploadImages(images, `userBusiness-${existingBusiness._id}`);
        existingBusiness.images = imageUrls;
        await existingBusiness.save();
        return existingBusiness;
    }
    async deleteBusinessImages(user) {
        const foundUser = await this.userModel.findById(user._id).exec();
        if (!foundUser) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        const existingBusiness = await this.userBusinessModel
            .findOne({ user: user._id })
            .exec();
        if (!existingBusiness) {
            throw new common_1.HttpException('User does not have a business account', common_1.HttpStatus.NOT_FOUND);
        }
        try {
            if (existingBusiness.images && existingBusiness.images.length > 0) {
                const imageKeys = existingBusiness.images.map((imageUrl) => {
                    const urlParts = imageUrl.split('/');
                    return urlParts[urlParts.length - 1];
                });
                await this.s3Service.deleteImages(imageKeys);
            }
        }
        catch (error) {
            console.error('Error deleting images in S3:', error);
        }
        existingBusiness.images = [];
        await existingBusiness.save();
        return existingBusiness;
    }
    async updateBusiness(businessData, user) {
        if (!user) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        const existingBusiness = await this.userBusinessModel
            .findOne({ user: user._id })
            .exec();
        if (!existingBusiness) {
            throw new common_1.HttpException('User does not have a business account', common_1.HttpStatus.NOT_FOUND);
        }
        const updatedBusiness = await this.userBusinessModel
            .findByIdAndUpdate(existingBusiness._id, { $set: businessData }, { new: true, runValidators: true })
            .exec();
        return updatedBusiness;
    }
    async getBusiness(user) {
        if (!user) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        const existingBusiness = await this.userBusinessModel
            .findOne({ user: user._id })
            .populate('user')
            .exec();
        if (!existingBusiness) {
            return {
                statusCode: common_1.HttpStatus.NOT_FOUND,
                message: 'Business account does not exist. Please create one',
            };
        }
        return existingBusiness;
    }
    async getAllBusiness() {
        return this.userBusinessModel
            .find()
            .populate('user')
            .exec();
    }
    async approveBusinessById(id, isApproved) {
        const business = await this.userBusinessModel.findById(id).exec();
        if (!business) {
            throw new common_1.HttpException('Business not found', common_1.HttpStatus.NOT_FOUND);
        }
        business.isApproved = isApproved;
        await business.save();
        if (isApproved) {
            const user = await this.userModel.findById(business.user).exec();
            if (user) {
                this.mailService.sendBusinessApprovalNotification(user.username, business.name);
            }
        }
        return business;
    }
    async getBusinessById(id) {
        const business = await this.userBusinessModel
            .findById(id)
            .populate('user')
            .exec();
        if (!business) {
            throw new common_1.HttpException('Business not found', common_1.HttpStatus.NOT_FOUND);
        }
        return business;
    }
    async createUserSuperAdmin(user) {
        const userExists = await this.findOne(user === null || user === void 0 ? void 0 : user.username);
        if (userExists) {
            throw new common_1.HttpException('Account already exists', common_1.HttpStatus.BAD_REQUEST);
        }
        const salt = await bcrypt.genSalt();
        user.password = await bcrypt.hash(user.password, salt);
        const createUser = await new this.userModel(user);
        return createUser.save();
    }
    async attachSupplierToUser(supplierId, userId) {
        var _a;
        try {
            const user = await this.userModel.findById(userId).exec();
            if (!user) {
                throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
            }
            const supplier = await this.supplierService.findOne(supplierId);
            if (supplier.user) {
                throw new common_1.HttpException(`Supplier already associated with a user ${(_a = supplier === null || supplier === void 0 ? void 0 : supplier.user) === null || _a === void 0 ? void 0 : _a.username}`, common_1.HttpStatus.CONFLICT);
            }
            try {
                await this.supplierService.attachUserToSupplier(user._id.toString(), supplierId);
            }
            catch (err) {
                console.log('Error', JSON.stringify(err));
            }
            user.supplier = new this.userModel.base.Types.ObjectId(supplierId);
            user.role = 'supplier';
            await user.save();
            return { user };
        }
        catch (err) {
            console.log('Error', JSON.stringify(err));
            throw err;
        }
    }
    async detachSupplierFromUser(supplierId, userId) {
        try {
            const user = await this.userModel.findById(userId).exec();
            if (!user) {
                throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
            }
            if (!user.supplier || user.supplier.toString() !== supplierId) {
                throw new common_1.HttpException('Supplier not associated with user', common_1.HttpStatus.BAD_REQUEST);
            }
            await this.userModel.updateOne({ _id: userId }, { $unset: { supplier: 1 } });
            try {
                await this.supplierService.detachUserFromSupplier(supplierId);
            }
            catch (err) {
                console.log('Error', JSON.stringify(err));
            }
            user.role = 'customer';
            await user.save();
            return { user };
        }
        catch (err) {
            console.log('Error', JSON.stringify(err));
            throw err;
        }
    }
    async deleteBusinessById(id) {
        const business = await this.userBusinessModel.findById(id).exec();
        if (!business) {
            throw new common_1.HttpException('Business not found', common_1.HttpStatus.NOT_FOUND);
        }
        try {
            if (business.images && business.images.length > 0) {
                const imageKeys = business.images.map((imageUrl) => {
                    const urlParts = imageUrl.split('/');
                    return urlParts[urlParts.length - 1];
                });
                await this.s3Service.deleteImages(imageKeys);
            }
        }
        catch (error) {
            console.error('Error deleting images from S3:', error);
        }
        await this.userBusinessModel.findByIdAndDelete(id).exec();
        return { message: 'Business deleted successfully' };
    }
};
UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(users_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(usersForgot_schema_1.UserForgot.name)),
    __param(2, (0, mongoose_1.InjectModel)(usersBusiness_schema_1.UserBusiness.name)),
    __param(3, (0, common_1.Inject)(supplier_service_1.SupplierService)),
    __param(4, (0, common_1.Inject)(s3_service_1.S3Service)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        supplier_service_1.SupplierService,
        s3_service_1.S3Service,
        mail_service_1.MailService])
], UsersService);
exports.UsersService = UsersService;
//# sourceMappingURL=users.service.js.map