import {
    parseOrder,
    type OrderRecord,
    type OrderStatus as BackendOrderStatus,
} from "@/features/orders/services/orderService";

import type {
    Rx,
    OrderType,
    OrderStatus,
    BackendAdminStage,
    Customer,
    Order,
    LabProgress,
} from "../types/admin";

// STATUS UMUM BACKEND
export const BACKEND_TO_ADMIN_STATUS: Record<
    BackendOrderStatus,
    OrderStatus
> = {
    PENDING_PAYMENT: "menunggu-pembayaran",
    PRESCRIPTION_REVIEW: "perlu-dicek",
    PROCESSING: "sedang-dibuat",
    SHIPPED: "dikirim",
    COMPLETED: "selesai",
    CANCELLED: "dibatalkan",
};

export const ADMIN_TO_BACKEND_STATUS: Partial<
    Record<OrderStatus, BackendOrderStatus>
> = {
    "menunggu-pembayaran": "PENDING_PAYMENT",
    "perlu-dicek": "PRESCRIPTION_REVIEW",
    "sedang-dibuat": "PROCESSING",
    dikirim: "SHIPPED",
    selesai: "COMPLETED",
    dibatalkan: "CANCELLED",
};

// STAGE KHUSUS ADMIN
export const BACKEND_STAGE_TO_ADMIN_STATUS: Record<
    BackendAdminStage,
    OrderStatus
> = {
    "menunggu-bayar": "menunggu-pembayaran",
    "perlu-dicek": "perlu-dicek",
    revisi: "revisi",
    "sedang-dibuat": "sedang-dibuat",
    siap: "siap",
    dikirim: "dikirim",
    selesai: "selesai",
    dibatalkan: "dibatalkan",
};

export const ADMIN_STATUS_TO_BACKEND_STAGE: Record<
    OrderStatus,
    BackendAdminStage
> = {
    "menunggu-pembayaran": "menunggu-bayar",
    "perlu-dicek": "perlu-dicek",
    revisi: "revisi",
    "sedang-dibuat": "sedang-dibuat",
    siap: "siap",
    dikirim: "dikirim",
    selesai: "selesai",
    dibatalkan: "dibatalkan",
};

export const BACKEND_STATUS_LABELS: Record<
    BackendOrderStatus,
    string
> = {
    PENDING_PAYMENT: "Menunggu Pembayaran",
    PRESCRIPTION_REVIEW: "Perlu Dicek",
    PROCESSING: "Sedang Dibuat",
    SHIPPED: "Dikirim",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
};

// STRUKTUR PESANAN KHUSUS ADMIN
export interface AdminOrderRecord extends OrderRecord {
    stage: BackendAdminStage;

    nextStages: BackendAdminStage[];

    customer: {
        id: string;
        name: string | null;
        phone: string | null;
        email: string | null;
    } | null;

    doctor: string | null;

    adminNote: string | null;

    revisionNote: string | null;

    lab: LabProgress;

    readyAt: string | null;
}

// HELPER VALIDASI
function isRecord(
    value: unknown
): value is Record<string, unknown> {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
    );
}

function isBackendStage(
    value: unknown
): value is BackendAdminStage {
    return (
        typeof value === "string" &&
        Object.prototype.hasOwnProperty.call(
            BACKEND_STAGE_TO_ADMIN_STATUS,
            value
        )
    );
}

function nullableText(
    value: unknown
): string | null {
    return typeof value === "string"
        ? value
        : null;
}

function toText(
    value: number | null | undefined
): string {
    return value == null ? "" : String(value);
}

// VALIDASI DATA PELANGGAN
function parseCustomer(
    value: unknown
): AdminOrderRecord["customer"] {
    if (value == null) return null;

    if (
        !isRecord(value) ||
        typeof value.id !== "string"
    ) {
        throw new Error(
            "Format pelanggan dari backend tidak valid."
        );
    }

    return {
        id: value.id,
        name: nullableText(value.name),
        phone: nullableText(value.phone),
        email: nullableText(value.email),
    };
}

// VALIDASI PROGRES LAB
function parseLab(
    value: unknown
): LabProgress {
    if (
        !isRecord(value) ||
        (value.table !== 1 && value.table !== 2) ||
        typeof value.step !== "number" ||
        !Number.isInteger(value.step) ||
        value.step < 0 ||
        value.step > 4 ||
        !Array.isArray(value.qc) ||
        value.qc.length !== 4 ||
        !value.qc.every(
            (item) => typeof item === "boolean"
        )
    ) {
        throw new Error(
            "Format progres laboratorium tidak valid."
        );
    }

    return {
        table: value.table,
        step: value.step,
        qc: [...value.qc],
    };
}

// PARSER PESANAN ADMIN
export function parseAdminOrder(
    value: unknown
): AdminOrderRecord {
    if (!isRecord(value)) {
        throw new Error(
            "Format pesanan admin tidak valid."
        );
    }

    // Menggunakan parser pesanan umum
    // yang sudah tersedia pada orderService.
    const baseOrder = parseOrder(value);

    if (!isBackendStage(value.stage)) {
        throw new Error(
            "Stage pesanan dari backend tidak dikenali."
        );
    }

    if (
        !Array.isArray(value.nextStages) ||
        !value.nextStages.every(isBackendStage)
    ) {
        throw new Error(
            "Pilihan stage pesanan tidak valid."
        );
    }

    return {
        ...baseOrder,

        stage: value.stage,

        nextStages: value.nextStages,

        customer: parseCustomer(value.customer),

        doctor: nullableText(value.doctor),

        adminNote: nullableText(value.adminNote),

        revisionNote: nullableText(
            value.revisionNote
        ),

        lab: parseLab(value.lab),

        readyAt: nullableText(value.readyAt),
    };
}

// KONVERSI RESEP
export function mapPrescription(
    order: OrderRecord
): Rx {
    const { prescription, pd } = order;

    const hasSeparatePD =
        pd.right != null &&
        pd.left != null;

    return {
        od: {
            sph: toText(prescription?.od.sph),
            cyl: toText(prescription?.od.cyl),
            axis: toText(prescription?.od.axis),
            add: toText(prescription?.od.add),
            pd: toText(pd.right),
        },

        os: {
            sph: toText(prescription?.os.sph),
            cyl: toText(prescription?.os.cyl),
            axis: toText(prescription?.os.axis),
            add: toText(prescription?.os.add),
            pd: toText(pd.left),
        },

        pdMode:
            !hasSeparatePD && pd.total != null
                ? "total"
                : "separate",

        pdTotal: toText(pd.total),
    };
}

// KONVERSI TIPE PESANAN
export function mapOrderType(
    type: OrderRecord["type"]
): OrderType {
    return type === "LENS_ONLY"
        ? "lensa"
        : "frame-lensa";
}

// KONVERSI PELANGGAN PESANAN
export function mapBackendCustomer(
    order: AdminOrderRecord
): Customer {
    return {
        id:
            order.customer?.id ??
            `unknown-${order.id}`,

        name:
            order.customer?.name?.trim() ||
            "Nama pelanggan belum tersedia",

        phone: order.customer?.phone ?? "",

        email: order.customer?.email ?? null,
    };
}

// KONVERSI PESANAN BACKEND KE ADMIN
export function mapBackendOrder(
    order: AdminOrderRecord
): Order {
    const customer = mapBackendCustomer(order);

    return {
        id: order.code,

        backendId: order.id,

        backendStatus: order.status,

        backendStage: order.stage,

        nextStages: order.nextStages.map(
            (stage) =>
                BACKEND_STAGE_TO_ADMIN_STATUS[stage]
        ),

        source: "backend",

        createdAt: order.createdAt,

        customerId: customer.id,

        type: mapOrderType(order.type),

        frameId: order.frame?.id,

        frame: order.frame?.name ?? "",

        frameSize: {
            width: order.frameSize.width,
            bridge: order.frameSize.bridge,
            height: order.frameSize.height,
            type: order.frameSize.type,
            lensDiameter: order.frameSize.lensDiameter,
        },

        lensId: order.lens?.id ?? "",

        lens: order.lens?.name ?? "",

        total: order.price.total,

        status:
            BACKEND_STAGE_TO_ADMIN_STATUS[
            order.stage
            ],

        rx: mapPrescription(order),

        doctor: order.doctor ?? "",

        note:
            order.adminNote ??
            order.notes ??
            "",

        adminNote: order.adminNote ?? "",

        customerNote: order.notes ?? "",
        revisionNote: order.revisionNote ?? "",

        paidAt: order.paidAt,

        readyAt: order.readyAt,

        prescriptionSource:
            order.prescriptionSource,

        prescriptionWarnings:
            order.prescriptionWarnings,

        lab: {
            table: order.lab.table,
            step: order.lab.step,
            qc: [...order.lab.qc],
        },
    };
}

export type MappedBackendOrder = ReturnType<
    typeof mapBackendOrder
>;