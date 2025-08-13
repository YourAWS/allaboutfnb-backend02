"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const cookieParser = require("cookie-parser");
const express_1 = require("express");
const helmet_1 = require("helmet");
async function bootstrap() {
    var _a;
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.use((0, express_1.urlencoded)({ extended: true, limit: '50mb' }));
    app.use(cookieParser());
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        forbidUnknownValues: false,
    }));
    app.enableCors({
        origin: (origin, callback) => {
            if (!origin ||
                origin.includes('allaboutfnb') ||
                origin.includes('vercel.app') ||
                origin.includes('localhost') ||
                origin === process.env.FRONTEND_URL) {
                callback(null, true);
            }
            else {
                callback(new Error('Not allowed by CORS'));
            }
        },
        credentials: true,
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        allowedHeaders: '*',
    });
    app.use((0, helmet_1.default)({
        referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }));
    await app.listen((_a = process.env.APP_PORT) !== null && _a !== void 0 ? _a : 3000);
    if (module.hot) {
        module.hot.accept();
        module.hot.dispose(() => app.close());
    }
}
bootstrap();
//# sourceMappingURL=main.js.map