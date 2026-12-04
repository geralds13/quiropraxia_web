/**
 * Tipos de documento de identidad admitidos en el formulario público de
 * reservas. Los códigos coinciden con el backend (``DNI``, ``CE``...).
 */

export type DocumentTypeCode = "DNI" | "CE" | "RUC" | "PASAPORTE" | "OTRO";

export interface DocumentTypeOption {
  value: DocumentTypeCode;
  label: string;
  shortLabel: string;
  maxLength: number;
  minLength: number;
  inputMode: "numeric" | "text";
  placeholder: string;
  numericOnly: boolean;
  lookup: boolean;
}

export const DOCUMENT_TYPE_OPTIONS: DocumentTypeOption[] = [
  {
    value: "DNI",
    label: "DNI",
    shortLabel: "DNI",
    maxLength: 8,
    minLength: 8,
    inputMode: "numeric",
    placeholder: "8 dígitos",
    numericOnly: true,
    lookup: true,
  },
  {
    value: "CE",
    label: "Carné de Extranjería (CE)",
    shortLabel: "CE",
    maxLength: 12,
    minLength: 9,
    inputMode: "text",
    placeholder: "9 a 12 caracteres",
    numericOnly: false,
    lookup: false,
  },
  {
    value: "PASAPORTE",
    label: "Pasaporte",
    shortLabel: "Pasaporte",
    maxLength: 12,
    minLength: 6,
    inputMode: "text",
    placeholder: "6 a 12 caracteres",
    numericOnly: false,
    lookup: false,
  },
  {
    value: "RUC",
    label: "RUC",
    shortLabel: "RUC",
    maxLength: 11,
    minLength: 11,
    inputMode: "numeric",
    placeholder: "11 dígitos",
    numericOnly: true,
    lookup: false,
  },
  {
    value: "OTRO",
    label: "Otro documento",
    shortLabel: "Otro",
    maxLength: 20,
    minLength: 1,
    inputMode: "text",
    placeholder: "Número de documento",
    numericOnly: false,
    lookup: false,
  },
];

export const DEFAULT_DOCUMENT_TYPE: DocumentTypeCode = "DNI";

const ALIASES: Record<string, DocumentTypeCode> = {
  "1": "DNI",
  DNI: "DNI",
  "4": "CE",
  CE: "CE",
  "CARNET DE EXTRANJERIA": "CE",
  "CARNE DE EXTRANJERIA": "CE",
  "CARNET DE EXTRANJERÍA": "CE",
  "CARNE DE EXTRANJERÍA": "CE",
  "6": "RUC",
  RUC: "RUC",
  "7": "PASAPORTE",
  PASAPORTE: "PASAPORTE",
  PASSPORT: "PASAPORTE",
  "0": "OTRO",
  OTRO: "OTRO",
};

export function normalizeDocumentType(
  value?: string | null,
): DocumentTypeCode {
  const key = String(value ?? "").trim().toUpperCase();
  if (!key) return DEFAULT_DOCUMENT_TYPE;
  return ALIASES[key] ?? DEFAULT_DOCUMENT_TYPE;
}

export function getDocumentTypeOption(
  value?: string | null,
): DocumentTypeOption {
  const code = normalizeDocumentType(value);
  return (
    DOCUMENT_TYPE_OPTIONS.find((option) => option.value === code) ??
    DOCUMENT_TYPE_OPTIONS[0]
  );
}

export function sanitizeDocumentNumber(
  value: string,
  documentType?: string | null,
): string {
  const option = getDocumentTypeOption(documentType);
  const raw = String(value ?? "");
  if (option.numericOnly) {
    return raw.replace(/\D/g, "").slice(0, option.maxLength);
  }
  return raw
    .replace(/\s+/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, option.maxLength);
}

export function validateDocumentNumber(
  documentType: string | null | undefined,
  value: string,
): string | null {
  const option = getDocumentTypeOption(documentType);
  const clean = sanitizeDocumentNumber(value, documentType);
  if (!clean) return "Ingresa tu número de documento.";
  if (clean.length < option.minLength || clean.length > option.maxLength) {
    if (option.value === "DNI") {
      return "Ingresa un DNI válido de 8 dígitos.";
    }
    if (option.value === "RUC") {
      return "Ingresa un RUC válido de 11 dígitos.";
    }
    if (option.value === "CE") {
      return "El Carné de Extranjería debe tener entre 9 y 12 caracteres alfanuméricos.";
    }
    if (option.value === "PASAPORTE") {
      return "El Pasaporte debe tener entre 6 y 12 caracteres alfanuméricos.";
    }
    return "El número de documento no es válido.";
  }
  return null;
}
