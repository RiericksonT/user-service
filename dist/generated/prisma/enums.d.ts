export declare const Gender: {
    readonly MALE: "MALE";
    readonly FEMALE: "FEMALE";
    readonly OTHER: "OTHER";
    readonly PREFER_NOT_TO_SAY: "PREFER_NOT_TO_SAY";
};
export type Gender = (typeof Gender)[keyof typeof Gender];
export declare const AddressType: {
    readonly HOME: "HOME";
    readonly WORK: "WORK";
    readonly BILLING: "BILLING";
    readonly SHIPPING: "SHIPPING";
    readonly OTHER: "OTHER";
};
export type AddressType = (typeof AddressType)[keyof typeof AddressType];
