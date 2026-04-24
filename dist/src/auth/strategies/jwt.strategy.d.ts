import { Strategy } from 'passport-jwt';
import { JwtPayload } from '../auth.service.js';
export interface RequestUser {
    id: string;
    email: string;
    roles: string[];
}
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    constructor();
    validate(payload: JwtPayload): RequestUser;
}
export {};
