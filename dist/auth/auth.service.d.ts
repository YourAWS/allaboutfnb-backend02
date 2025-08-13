import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
export declare class AuthService {
    private usersService;
    private jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    validateUser(username: string, userId: string): Promise<any>;
    login({ username, password }: any): Promise<{
        username: any;
        role: any;
        access_token: string;
        supplier: any;
    }>;
    decodedJwt(accessToken: string): Promise<any>;
}
