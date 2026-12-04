"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CalendarOff,
  Check,
  CircleCheckBig,
  Clock,
  Copy,
  Download,
  ImagePlus,
  Info,
  Loader2,
  Moon,
  QrCode,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  Upload,
  UserRound,
  Users,
  X,
} from "lucide-react";

import { formatDuration, formatSoles } from "@/lib/format";
import {
  DEFAULT_DOCUMENT_TYPE,
  DOCUMENT_TYPE_OPTIONS,
  getDocumentTypeOption,
  normalizeDocumentType,
  sanitizeDocumentNumber,
  validateDocumentNumber,
} from "@/lib/document-types";
import type { DocumentTypeOption } from "@/lib/document-types";
import {
  BookingApiError,
  createWebBooking,
  getAvailability,
  getPublicPackages,
  getPublicPaymentInfo,
  getPublicProfessionals,
  getPublicServices,
  lookupDni,
} from "@/services/wellnessService";
import type {
  AvailabilitySlot,
  BookingType,
  DayAvailability,
  PublicPackage,
  PublicPaymentInfo,
  PublicProfessional,
  PublicService,
  WellnessAlertLevel,
  WellnessPaymentMethod,
} from "@/types/wellness";

function todayIso(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

const ALERT_OPTIONS: {
  value: WellnessAlertLevel;
  emoji: string;
  title: string;
  hint: string;
  active: string;
  dot: string;
}[] = [
  {
    value: "GREEN",
    emoji: "🟢",
    title: "Sin riesgo",
    hint: "Me siento bien, busco mantenimiento / relajación",
    active: "border-emerald-500/50 bg-emerald-50",
    dot: "bg-emerald-500",
  },
  {
    value: "YELLOW",
    emoji: "🟡",
    title: "Precaución",
    hint: "Tengo dolor moderado o molestia recurrente",
    active: "border-[#d8b26a]/60 bg-[#fbf3e3]",
    dot: "bg-[#d8a84e]",
  },
  {
    value: "RED",
    emoji: "🔴",
    title: "Riesgo / Contraindicación",
    hint: "Hernia diagnosticada, prótesis, embarazo u osteoporosis",
    active: "border-red-500/60 bg-red-500/10",
    dot: "bg-red-400",
  },
];

const STEP_DEFS = [
  { id: 1, label: "Servicio", icon: Sparkles },
  { id: 2, label: "Fecha y Turno", icon: CalendarClock },
  { id: 3, label: "Datos Personales", icon: UserRound },
  { id: 4, label: "Pago", icon: QrCode },
] as const;

// La reserva de un paquete no elige servicio: inicia en fecha de la 1ª sesión.
const PACKAGE_STEP_DEFS = [
  { id: 2, label: "Fecha y Turno", icon: CalendarClock },
  { id: 3, label: "Datos Personales", icon: UserRound },
  { id: 4, label: "Pago", icon: QrCode },
] as const;

interface BookingModalProps {
  initialServiceId: number | null;
  initialPackageId?: number | null;
  onClose: () => void;
}

export default function BookingModal({
  initialServiceId,
  initialPackageId = null,
  onClose,
}: BookingModalProps) {
  const isPackage = initialPackageId != null;
  const bookingType: BookingType = isPackage ? "PACKAGE" : "SERVICE";
  const [step, setStep] = useState(initialServiceId ? 2 : isPackage ? 2 : 1);

  // Catálogo de servicios.
  const [services, setServices] = useState<PublicService[] | null>(null);
  const [servicesError, setServicesError] = useState<string | null>(null);

  // Paquete preseleccionado (modo PACKAGE).
  const [packages, setPackages] = useState<PublicPackage[] | null>(null);
  const [packageId] = useState<number | null>(initialPackageId);

  // Datos de la reserva.
  const [serviceId, setServiceId] = useState<number | null>(initialServiceId);
  const [date, setDate] = useState(() => todayIso());
  const [time, setTime] = useState("");
  const [professionalId, setProfessionalId] = useState<number | null>(null);
  const [professionals, setProfessionals] = useState<PublicProfessional[]>([]);
  const [professionalsLoading, setProfessionalsLoading] = useState(false);
  const [professionalsError, setProfessionalsError] = useState<string | null>(
    null,
  );
  const [documentType, setDocumentType] = useState(DEFAULT_DOCUMENT_TYPE);
  const documentOption = getDocumentTypeOption(documentType);
  const [dni, setDni] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [alertLevel, setAlertLevel] = useState<WellnessAlertLevel>("GREEN");
  const [medicalAlerts, setMedicalAlerts] = useState("");

  // Pago del adelanto (paso 4): QR de la empresa, N° de operación y voucher.
  const [paymentInfo, setPaymentInfo] = useState<PublicPaymentInfo | null>(null);
  const [paymentInfoError, setPaymentInfoError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] =
    useState<WellnessPaymentMethod>("YAPE");
  const [operationNumber, setOperationNumber] = useState("");
  const [advanceAmount, setAdvanceAmount] = useState("");
  const [voucherFile, setVoucherFile] = useState<File | null>(null);
  const [voucherPreview, setVoucherPreview] = useState<string | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Estados de UI.
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  // Bloqueo defensivo: un servicio/paquete oculto en la web (o enlace antiguo)
  // no puede reservarse aunque llegue preseleccionado.
  const [selectionUnavailable, setSelectionUnavailable] = useState(false);

  // Cierre animado: reproduce la salida antes de desmontar el modal.
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    window.setTimeout(() => onClose(), 220);
  }, [onClose]);

  // Disponibilidad real del día (motor anticolisión del backend).
  const [availability, setAvailability] = useState<DayAvailability | null>(null);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [availabilityRefreshKey, setAvailabilityRefreshKey] = useState(0);

  const loadServices = useCallback(async () => {
    setServicesError(null);
    try {
      setServices(await getPublicServices());
    } catch {
      setServicesError(
        "No pudimos cargar los servicios. Reintenta en unos segundos.",
      );
      setServices([]);
    }
  }, []);

  useEffect(() => {
    if (services === null && servicesError === null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- carga perezosa al abrir el modal
      void loadServices();
    }
  }, [services, servicesError, loadServices]);

  // Carga el catálogo de paquetes solo en modo PACKAGE (para la cabecera).
  useEffect(() => {
    if (!isPackage || packages !== null) return;
    void (async () => {
      try {
        setPackages(await getPublicPackages());
      } catch {
        setPackages([]);
      }
    })();
  }, [isPackage, packages]);

  // Guardia de visibilidad: si el servicio preseleccionado ya no está publicado
  // en la web (oculto por el administrador), se descarta y vuelve al paso 1.
  useEffect(() => {
    if (isPackage || services === null || serviceId == null) return;
    if (!services.some((service) => service.id === serviceId)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- descarta una selección oculta
      setServiceId(null);
      setStep(1);
      setFormError(
        "El servicio seleccionado ya no está disponible en la web. Elige otro servicio.",
      );
    }
  }, [isPackage, services, serviceId]);

  // Guardia de visibilidad para paquetes: si el paquete preseleccionado no está
  // publicado en la web, se bloquea la reserva y se muestra un aviso.
  useEffect(() => {
    if (!isPackage || packages === null) return;
    if (!packages.some((entry) => entry.id === packageId)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- bloquea un paquete oculto
      setSelectionUnavailable(true);
    }
  }, [isPackage, packages, packageId]);

  // Consulta la disponibilidad real (anticolisión) al elegir fecha y servicio.
  useEffect(() => {
    if (step !== 2 || !date) return;
    if (!serviceId && !packageId) return;
    let cancelled = false;
    void (async () => {
      setAvailabilityLoading(true);
      setAvailabilityError(null);
      setAvailability(null);
      try {
        const data = await getAvailability(date, serviceId, packageId);
        if (cancelled) return;
        setAvailability(data);
        // Si la hora elegida dejó de estar disponible, se deselecciona.
        setTime((current) => {
          if (!current) return current;
          const match = [...data.morning, ...data.afternoon].find(
            (slot) => slot.time === current,
          );
          return match && match.available ? current : "";
        });
      } catch (error) {
        if (cancelled) return;
        setAvailability(null);
        setAvailabilityError(
          error instanceof Error
            ? error.message
            : "No pudimos consultar la disponibilidad. Intenta nuevamente.",
        );
      } finally {
        if (!cancelled) setAvailabilityLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [step, serviceId, packageId, date, availabilityRefreshKey]);

  // Profesionales / responsables disponibles para el bloque elegido.
  useEffect(() => {
    // Al avanzar a Datos Personales se conserva la especialista elegida; solo
    // se limpia cuando cambia la fecha, la hora o el servicio.
    if (step !== 2) return;
    if (!date || !time || (!serviceId && !packageId)) {
      const resetTimer = window.setTimeout(() => {
        setProfessionals([]);
        setProfessionalsError(null);
        setProfessionalId(null);
      }, 0);
      return () => window.clearTimeout(resetTimer);
    }
    let cancelled = false;
    void (async () => {
      setProfessionalsLoading(true);
      setProfessionalsError(null);
      try {
        const data = await getPublicProfessionals({
          serviceId: serviceId ?? undefined,
          packageId: packageId ?? undefined,
          date,
          time,
        });
        if (cancelled) return;
        setProfessionals(data.professionals);
        setProfessionalId((current) =>
          current && data.professionals.some((item) => item.id === current)
            ? current
            : null,
        );
      } catch (error) {
        if (cancelled) return;
        setProfessionals([]);
        setProfessionalsError(
          error instanceof Error
            ? error.message
            : "No pudimos consultar los especialistas disponibles.",
        );
      } finally {
        if (!cancelled) setProfessionalsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [step, serviceId, packageId, date, time]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") requestClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [requestClose]);

  const runLookup = useCallback(async (value: string) => {
    if (documentType !== "DNI") return;
    setLookingUp(true);
    setLookupMessage(null);
    try {
      const result = await lookupDni(value);
      const names = [
        result.nombres,
        result.apellido_paterno,
        result.apellido_materno,
      ]
        .filter(Boolean)
        .join(" ")
        .trim();
      setFullName(result.nombre_completo || names);
      setLookupMessage("Datos encontrados en RENIEC.");
    } catch (error) {
      setLookupMessage(
        error instanceof Error
          ? error.message
          : "No se pudo consultar el DNI. Elige tus nombres manualmente.",
      );
    } finally {
      setLookingUp(false);
    }
  }, [documentType]);

  function handleDniChange(value: string) {
    const cleaned = sanitizeDocumentNumber(value, documentType);
    setDni(cleaned);
    setLookupMessage(null);
    if (documentType === "DNI" && cleaned.length === 8) {
      void runLookup(cleaned);
    }
  }

  function handleDocumentTypeChange(value: string) {
    const nextType = normalizeDocumentType(value);
    setDocumentType(nextType);
    setDni((current) => sanitizeDocumentNumber(current, nextType));
    setLookupMessage(null);
  }

  const maxReachable = useMemo(() => {
    if (isPackage) {
      if (!packageId) return 1;
    } else if (!serviceId) {
      return 1;
    }
    if (!date || !time) return 2;
    return 3;
  }, [isPackage, packageId, serviceId, date, time]);

  function goToStep(target: number) {
    if (target > maxReachable || target < 1) return;
    setFormError(null);
    setStep(target);
  }

  function goNext() {
    setFormError(null);
    if (step === 1) {
      if (!serviceId) {
        setFormError("Selecciona un servicio para continuar.");
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!date) {
        setFormError("Selecciona una fecha.");
        return;
      }
      if (date < todayIso()) {
        setFormError("La fecha no puede ser anterior a hoy.");
        return;
      }
      if (!time) {
        setFormError("Selecciona una hora de atención.");
        return;
      }
      setStep(3);
      return;
    }
    if (step === 3) {
      const documentError = validateDocumentNumber(documentType, dni);
      if (documentError) {
        setFormError(documentError);
        return;
      }
      if (!fullName.trim()) {
        setFormError("Ingresa tus nombres completos.");
        return;
      }
      if (!phone.trim()) {
        setFormError("Ingresa tu celular / WhatsApp.");
        return;
      }
      setStep(4);
      return;
    }
    if (step === 4) {
      if (!operationNumber.trim()) {
        setFormError("Ingresa el número de operación de tu pago.");
        return;
      }
      void submit();
    }
  }

  async function submit() {
    if (isPackage ? !packageId : !serviceId) return;
    setSubmitting(true);
    setFormError(null);
    try {
      await createWebBooking({
        booking_type: bookingType,
        service_id: serviceId ?? undefined,
        package_id: isPackage ? packageId ?? undefined : undefined,
        document_type: documentType,
        document_number: dni,
        full_name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        date,
        time,
        professional_id: professionalId,
        notes: notes.trim(),
        alert_level: alertLevel,
        medical_alerts: medicalAlerts.trim(),
        operation_number: operationNumber.trim(),
        advance_amount_declared: advanceAmount.trim() || suggestedAdvance,
        payment_method_declared: paymentMethod,
        voucher_image: voucherFile,
      });
      setStep(5);
    } catch (error) {
      // El horario se ocupó entre la consulta y la confirmación: se refresca
      // la grilla en tiempo real y se devuelve al usuario al paso de horario.
      if (error instanceof BookingApiError && error.code === "SLOT_UNAVAILABLE") {
        setFormError(error.message);
        setTime("");
        setStep(2);
        setAvailabilityRefreshKey((key) => key + 1);
        return;
      }
      setFormError(
        error instanceof Error
          ? error.message
          : "No se pudo registrar la reserva. Intenta nuevamente.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const selectedService = services?.find((service) => service.id === serviceId);
  const selectedPackage = packages?.find((entry) => entry.id === packageId) ?? null;
  const stepDefinitions = isPackage ? PACKAGE_STEP_DEFS : STEP_DEFS;

  // Total y adelanto sugerido (50%) del servicio o paquete seleccionado.
  const rawPrice = Number(
    (isPackage ? selectedPackage?.price : selectedService?.price) ?? 0,
  );
  const totalPrice = Number.isFinite(rawPrice) ? rawPrice : 0;
  const suggestedAdvance =
    totalPrice > 0 ? (totalPrice * 0.5).toFixed(2) : "0.00";

  // Carga los datos de pago (QR) solo al entrar al paso de pago.
  useEffect(() => {
    if (step !== 4 || paymentInfo !== null || paymentInfoError !== null) return;
    void (async () => {
      try {
        setPaymentInfo(await getPublicPaymentInfo());
      } catch {
        setPaymentInfoError(
          "No pudimos cargar los datos de pago. Escríbenos por WhatsApp.",
        );
      }
    })();
  }, [step, paymentInfo, paymentInfoError]);

  // Inicializa el monto del adelanto (50%) al entrar al paso de pago.
  useEffect(() => {
    if (step === 4 && !advanceAmount && suggestedAdvance !== "0.00") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- default del adelanto
      setAdvanceAmount(suggestedAdvance);
    }
  }, [step, advanceAmount, suggestedAdvance]);

  // Libera la URL de vista previa del voucher al cambiar o desmontar.
  useEffect(() => {
    return () => {
      if (voucherPreview) URL.revokeObjectURL(voucherPreview);
    };
  }, [voucherPreview]);

  function handleVoucherChange(file: File | null) {
    setVoucherFile(file);
    setVoucherPreview(file ? URL.createObjectURL(file) : null);
  }

  async function copyPhone() {
    const phone = paymentInfo?.phone?.trim();
    if (!phone) return;
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      setCopiedPhone(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4">
      <button
        type="button"
        aria-label="Cerrar"
        onClick={requestClose}
        className={`absolute inset-0 cursor-default bg-[#3d3430]/35 backdrop-blur-sm ${
          closing ? "animate-overlay-out" : "animate-overlay-in"
        }`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Reservar cita"
        className={`glass-panel relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-rose/20 shadow-2xl shadow-rose-soft/80 ${
          closing ? "animate-panel-out" : "animate-panel-in"
        }`}
      >
        <header className="relative shrink-0 border-b border-sand px-5 py-4 sm:px-7 sm:py-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-rose/10 blur-3xl"
          />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#C98A8A]">
                Reserva online
              </p>
              <h3 className="mt-1 text-xl font-bold text-cocoa sm:text-2xl">
                {isPackage && selectedPackage
                  ? `Reserva tu Paquete: ${selectedPackage.name}`
                  : "Agenda tu cita"}
              </h3>
            </div>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Cerrar"
              className="rounded-lg p-1.5 text-warm-muted transition-all hover:bg-sand/60 hover:text-cocoa active:scale-90"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {step < 5 ? (
            <Stepper
              definitions={stepDefinitions}
              current={step}
              maxReachable={maxReachable}
              onSelect={goToStep}
            />
          ) : null}
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          {selectionUnavailable ? (
            <div className="rounded-2xl border border-[#d8b26a]/40 bg-[#fbf3e3] p-6 text-center">
              <p className="text-sm font-semibold text-[#8a6a2f]">
                Este paquete ya no está disponible
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#9a7a3f]">
                El paquete seleccionado fue ocultado de la web de reservas.
                Elige otro paquete desde la página o escríbenos por WhatsApp.
              </p>
            </div>
          ) : (
          <div key={step} className="animate-step-in">
            {isPackage && selectedPackage && step < 5 ? (
            <div className="mb-4 rounded-2xl border border-rose/20 bg-rose-soft/50 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-wellness-primary to-wellness-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {selectedPackage.total_sessions} sesiones
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-wellness-500/10 px-3 py-1 text-xs font-semibold text-wellness-400">
                  {formatSoles(selectedPackage.price)}
                </span>
                {selectedPackage.validity_days > 0 ? (
                  <span className="inline-flex items-center rounded-full bg-sand/60 px-3 py-1 text-xs font-medium text-warm-gray">
                    Válido {selectedPackage.validity_days} días
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-warm-gray">
                Vas a agendar la <strong className="text-cocoa">primera sesión</strong>{" "}
                de tu paquete. Las siguientes sesiones las coordinarás con nuestro
                equipo.
              </p>
            </div>
          ) : null}

          {step === 1 ? (
            <ServiceStep
              services={services}
              error={servicesError}
              selectedId={serviceId}
              onRetry={() => void loadServices()}
              onSelect={(id) => {
                setServiceId(id);
                setFormError(null);
              }}
            />
          ) : null}

          {step === 2 ? (
            <ScheduleStep
              title={
                isPackage
                  ? "Paso 1: Elige la fecha y hora para tu primera sesión"
                  : "Elige fecha y turno"
              }
              date={date}
              time={time}
              availability={availability}
              loading={availabilityLoading}
              error={availabilityError}
              professionals={professionals}
              professionalsLoading={professionalsLoading}
              professionalsError={professionalsError}
              professionalId={professionalId}
              onChangeProfessional={setProfessionalId}
              onChangeDate={(value) => {
                setDate(value);
                setTime("");
                setProfessionalId(null);
                setFormError(null);
              }}
              onChangeTime={(value) => {
                setTime(value);
                setProfessionalId(null);
                setFormError(null);
              }}
              onRetry={() => setAvailabilityRefreshKey((key) => key + 1)}
            />
          ) : null}

          {step === 3 ? (
            <PatientStep
              documentType={documentType}
              documentOption={documentOption}
              dni={dni}
              fullName={fullName}
              phone={phone}
              email={email}
              notes={notes}
              alertLevel={alertLevel}
              medicalAlerts={medicalAlerts}
              lookingUp={lookingUp}
              lookupMessage={lookupMessage}
              onChangeDocumentType={handleDocumentTypeChange}
              onChangeDni={handleDniChange}
              onLookup={() => documentType === "DNI" && dni.length === 8 && void runLookup(dni)}
              onChangeFullName={setFullName}
              onChangePhone={setPhone}
              onChangeEmail={setEmail}
              onChangeNotes={setNotes}
              onChangeAlertLevel={setAlertLevel}
              onChangeMedicalAlerts={setMedicalAlerts}
            />
          ) : null}

          {step === 4 ? (
            <PaymentStep
              isPackage={isPackage}
              itemName={selectedPackage?.name ?? selectedService?.name ?? ""}
              totalPrice={totalPrice}
              advanceAmount={advanceAmount}
              onChangeAdvance={setAdvanceAmount}
              paymentInfo={paymentInfo}
              paymentInfoError={paymentInfoError}
              paymentMethod={paymentMethod}
              onChangePaymentMethod={setPaymentMethod}
              operationNumber={operationNumber}
              onChangeOperationNumber={setOperationNumber}
              voucherFile={voucherFile}
              voucherPreview={voucherPreview}
              onChangeVoucher={handleVoucherChange}
              copiedPhone={copiedPhone}
              onCopyPhone={() => void copyPhone()}
            />
          ) : null}

          {step === 5 ? (
            <SuccessStep
              isPackage={isPackage}
              operationNumber={operationNumber}
            />
          ) : null}
          </div>
          )}

          {formError ? (
            <p className="mt-4 animate-step-in rounded-lg border border-rose/40 bg-rose-soft/60 px-3 py-2 text-sm text-[#a24b4b]">
              {formError}
            </p>
          ) : null}
        </div>

        <footer className="shrink-0 border-t border-sand px-5 py-4 sm:px-7">
          {step < 5 && !selectionUnavailable ? (
            <div className="flex items-center gap-3">
              {step > (isPackage ? 2 : 1) ? (
                <button
                  type="button"
                  onClick={() => goToStep(step - 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-wellness-border px-4 py-3 text-sm font-semibold text-cocoa transition-all hover:border-rose/50 hover:text-cocoa active:scale-[0.98]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Atrás
                </button>
              ) : null}
              <button
                type="button"
                onClick={goNext}
                disabled={submitting || (step === 2 && !time)}
                className="btn-glow inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-rose-deep px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    {step === 4 ? "Confirmar reserva" : "Continuar"}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={requestClose}
              className="btn-glow w-full rounded-full bg-rose-deep px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose active:scale-[0.98]"
            >
              Entendido
            </button>
          )}
          {step < 5 && isPackage && selectedPackage ? (
            <p className="mt-3 truncate text-center text-xs text-warm-muted">
              Paquete seleccionado:{" "}
              <span className="font-semibold text-warm-gray">
                {selectedPackage.name}
              </span>{" "}
              · {selectedPackage.total_sessions} sesiones
            </p>
          ) : step < 5 && selectedService ? (
            <p className="mt-3 truncate text-center text-xs text-warm-muted">
              Servicio seleccionado:{" "}
              <span className="font-semibold text-warm-gray">
                {selectedService.name}
              </span>
            </p>
          ) : null}
        </footer>
      </div>
    </div>
  );
}

function Stepper({
  definitions,
  current,
  maxReachable,
  onSelect,
}: {
  definitions: ReadonlyArray<{
    readonly id: number;
    readonly label: string;
    readonly icon: React.ComponentType<{ className?: string }>;
  }>;
  current: number;
  maxReachable: number;
  onSelect: (step: number) => void;
}) {
  return (
    <ol className="relative mt-5 flex items-center gap-1.5">
      {definitions.map((definition, index) => {
        const done = current > definition.id;
        const active = current === definition.id;
        const reachable = definition.id <= maxReachable;
        const Icon = definition.icon;
        return (
          <li key={definition.id} className="flex flex-1 items-center gap-1.5">
            <button
              type="button"
              disabled={!reachable}
              onClick={() => onSelect(definition.id)}
              aria-current={active ? "step" : undefined}
              className={`inline-flex items-center gap-2 rounded-full px-2 py-1.5 text-xs font-semibold transition-all active:scale-[0.96] ${
                active
                  ? "bg-rose-soft text-cocoa"
                  : done
                    ? "text-[#C98A8A]"
                    : reachable
                      ? "text-warm-gray hover:bg-sand/60"
                      : "cursor-not-allowed text-[#b5aca5]"
              }`}
            >
              <span
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[11px] transition-colors ${
                  active
                    ? "border-[#C98A8A] bg-rose-deep text-white"
                    : done
                      ? "border-[#C98A8A] text-[#C98A8A]"
                      : "border-sand-deep"
                }`}
              >
                {done ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Icon className="h-3.5 w-3.5" />
                )}
              </span>
              <span className="hidden sm:inline">{definition.label}</span>
            </button>
            {index < definitions.length - 1 ? (
              <span
                className={`h-px flex-1 ${
                  current > definition.id ? "bg-[#C98A8A]/50" : "bg-sand-deep"
                }`}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

function StepTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <p className="flex items-center gap-2 text-sm font-semibold text-cocoa">
      {icon}
      {title}
    </p>
  );
}

function ServiceStep({
  services,
  error,
  selectedId,
  onSelect,
  onRetry,
}: {
  services: PublicService[] | null;
  error: string | null;
  selectedId: number | null;
  onSelect: (id: number) => void;
  onRetry: () => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ALL");

  const categories = useMemo(() => {
    if (!services) return [];
    const map = new Map<string, string>();
    for (const service of services) {
      if (service.category && !map.has(service.category)) {
        map.set(service.category, service.category_display || service.category);
      }
    }
    return Array.from(map, ([value, label]) => ({ value, label }));
  }, [services]);

  const filtered = useMemo(() => {
    if (!services) return [];
    const term = query.trim().toLowerCase();
    return services.filter((service) => {
      const matchesCategory = category === "ALL" || service.category === category;
      if (!matchesCategory) return false;
      if (!term) return true;
      return (
        service.name.toLowerCase().includes(term) ||
        (service.category_display || "").toLowerCase().includes(term) ||
        (service.description || "").toLowerCase().includes(term)
      );
    });
  }, [services, query, category]);

  if (services === null && !error) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-warm-gray">
        <Loader2 className="h-4 w-4 animate-spin" />
        Cargando servicios...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-wellness-border bg-wellness-card/60 p-6 text-center">
        <p className="text-sm text-warm-gray">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-lg bg-rose-soft px-4 py-2 text-sm font-semibold text-rose-deep"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (!services || services.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-warm-muted">
        Aún no hay servicios publicados. Escríbenos por WhatsApp.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <StepTitle
        icon={<Sparkles className="h-4 w-4 text-[#C98A8A]" />}
        title="¿Qué servicio necesitas?"
      />

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nombre o categoría..."
          className="w-full rounded-xl border border-wellness-border bg-wellness-darkBg py-3 pl-10 pr-4 text-sm text-cocoa placeholder:text-warm-muted focus:border-[#C98A8A]/60 focus:outline-none"
        />
      </div>

      {categories.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          <CategoryChip
            active={category === "ALL"}
            label="Todos"
            onClick={() => setCategory("ALL")}
          />
          {categories.map((entry) => (
            <CategoryChip
              key={entry.value}
              active={category === entry.value}
              label={entry.label}
              onClick={() => setCategory(entry.value)}
            />
          ))}
        </div>
      ) : null}

      {filtered.length > 0 ? (
        <div className="grid max-h-[420px] grid-cols-1 gap-3 overflow-y-auto pr-1 md:grid-cols-2">
          {filtered.map((service) => {
            const active = service.id === selectedId;
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => onSelect(service.id)}
                aria-pressed={active}
                className={`relative flex flex-col gap-3 rounded-2xl border p-4 text-left transition-all active:scale-[0.99] ${
                  active
                    ? "border-[#C98A8A]/70 bg-rose-soft/60 ring-2 ring-[#C98A8A] shadow-lg shadow-rose/20"
                    : "border-wellness-border bg-wellness-card/60 hover:border-[#C98A8A]/40 hover:bg-rose-soft/40"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full transition-all duration-200 ${
                    active
                      ? "scale-100 bg-rose-deep text-white"
                      : "scale-90 border border-sand-deep text-transparent"
                  }`}
                >
                  <Check className="h-4 w-4" />
                </span>

                <span className="pr-8 text-sm font-bold leading-snug text-cocoa">
                  {service.name}
                </span>

                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-sand/60 px-2 py-0.5 text-[11px] font-medium text-warm-gray">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {formatDuration(service.duration_minutes)}
                  </span>
                  {service.category_display ? (
                    <span className="inline-flex rounded-full bg-rose/10 px-2 py-0.5 text-[11px] font-semibold text-rose-deep">
                      {service.category_display}
                    </span>
                  ) : null}
                </span>

                {Array.isArray(service.includes) &&
                service.includes.length > 0 ? (
                  <span className="flex flex-col gap-1 text-[11px] text-warm-gray">
                    {service.includes.map((include, index) => (
                      <span
                        key={`${service.id}-inc-${index}`}
                        className="flex items-start gap-1.5"
                      >
                        <span className="mt-0.5 font-bold text-rose-deep">
                          •
                        </span>
                        <span>{include}</span>
                      </span>
                    ))}
                  </span>
                ) : null}

                {service.protocol_notes &&
                service.protocol_notes.trim() !== "" ? (
                  <span className="flex items-start gap-2 rounded-lg border border-taupe/25 bg-rose-soft/80 p-2.5 text-[11px] text-rose-deep">
                    <span aria-hidden="true" className="text-sm">
                      ℹ️
                    </span>
                    <span className="leading-snug">
                      {service.protocol_notes}
                    </span>
                  </span>
                ) : null}

                <span className="mt-auto text-base font-semibold text-[#C98A8A]">
                  {formatSoles(service.price)}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="rounded-xl border border-wellness-border bg-wellness-card/60 px-4 py-8 text-center text-sm text-warm-muted">
          No encontramos servicios para tu búsqueda.
        </p>
      )}
    </div>
  );
}

function CategoryChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all active:scale-[0.96] ${
        active
          ? "border-[#C98A8A]/60 bg-[#C98A8A]/15 text-cocoa shadow-sm shadow-rose/20"
          : "border-wellness-border bg-wellness-card/60 text-warm-gray hover:border-[#C98A8A]/40 hover:text-cocoa"
      }`}
    >
      {label}
    </button>
  );
}

function ScheduleStep({
  title,
  date,
  time,
  availability,
  loading,
  error,
  professionals,
  professionalsLoading,
  professionalsError,
  professionalId,
  onChangeProfessional,
  onChangeDate,
  onChangeTime,
  onRetry,
}: {
  title: string;
  date: string;
  time: string;
  availability: DayAvailability | null;
  loading: boolean;
  error: string | null;
  professionals: PublicProfessional[];
  professionalsLoading: boolean;
  professionalsError: string | null;
  professionalId: number | null;
  onChangeProfessional: (value: number | null) => void;
  onChangeDate: (value: string) => void;
  onChangeTime: (value: string) => void;
  onRetry: () => void;
}) {
  const inputClass =
    "w-full rounded-xl border border-wellness-border bg-wellness-darkBg px-3.5 py-3 text-sm text-cocoa focus:border-[#C98A8A]/60 focus:outline-none";

  return (
    <div className="space-y-4">
      <StepTitle
        icon={<CalendarClock className="h-4 w-4 text-[#C98A8A]" />}
        title={title}
      />
      <div className="max-w-xs">
        <label
          htmlFor="bk-date"
          className="mb-1.5 block text-xs font-semibold text-warm-muted"
        >
          Fecha preferida
        </label>
        <input
          id="bk-date"
          type="date"
          value={date}
          min={todayIso()}
          onChange={(event) => onChangeDate(event.target.value)}
          className={inputClass}
        />
      </div>

      {loading ? (
        <AvailabilitySkeleton />
      ) : error ? (
        <div className="rounded-2xl border border-wellness-border bg-wellness-card/60 p-5 text-center">
          <p className="text-sm text-warm-gray">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-rose-soft px-4 py-2 text-sm font-semibold text-rose-deep transition-colors hover:bg-rose/25"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reintentar
          </button>
        </div>
      ) : availability && availability.is_closed ? (
        <div className="flex items-start gap-3 rounded-2xl border border-[#d8b26a]/40 bg-[#fbf3e3] p-4 text-left">
          <CalendarOff
            className="mt-0.5 h-5 w-5 shrink-0 text-[#a47b33]"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-[#8a6a2f]">
              El centro no atiende este día
            </p>
            <p className="mt-0.5 text-xs text-[#9a7a3f]">
              {availability.day_name
                ? `No hay atención los ${availability.day_name}. Por favor elige otra fecha.`
                : "Por favor elige otra fecha."}
            </p>
          </div>
        </div>
      ) : availability && availability.is_past ? (
        <div className="flex items-start gap-3 rounded-2xl border border-wellness-border bg-wellness-card/60 p-4 text-left">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#C98A8A]"
            aria-hidden="true"
          />
          <p className="text-sm text-warm-gray">
            Esta fecha ya pasó. Elige una fecha a partir de hoy.
          </p>
        </div>
      ) : availability ? (
        <div className="space-y-4">
          <ShiftPanel
            icon={<Sun className="h-4 w-4" aria-hidden="true" />}
            label="Turno Mañana"
            slots={availability.morning}
            selectedTime={time}
            onSelect={onChangeTime}
          />
          <ShiftPanel
            icon={<Moon className="h-4 w-4" aria-hidden="true" />}
            label="Turno Tarde"
            slots={availability.afternoon}
            selectedTime={time}
            onSelect={onChangeTime}
          />

          {time ? (
            <div className="rounded-2xl border border-wellness-border bg-wellness-card/40 p-4">
              <div className="mb-3 flex items-center gap-2">
                <UserRound className="h-4 w-4 text-[#C98A8A]" aria-hidden="true" />
                <h4 className="text-sm font-semibold text-cocoa">
                  Especialista / Responsable de atención
                </h4>
              </div>
              {professionalsLoading ? (
                <div className="flex items-center gap-2 text-sm text-warm-muted">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Buscando profesionales disponibles...
                </div>
              ) : professionalsError ? (
                <p className="text-sm text-[#a47b33]">{professionalsError}</p>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => onChangeProfessional(null)}
                    aria-pressed={professionalId === null}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-all ${
                      professionalId === null
                        ? "border-[#C98A8A] bg-[#C98A8A]/15 text-cocoa"
                        : "border-wellness-border bg-wellness-darkBg text-cocoa hover:border-rose/50"
                    }`}
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-soft text-rose-deep">
                      <Users className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">
                        Cualquier especialista disponible
                      </span>
                      <span className="block text-xs text-warm-muted">
                        Te asignaremos la profesional libre en ese horario
                      </span>
                    </span>
                  </button>
                  {professionals.map((professional) => {
                    const selected = professionalId === professional.id;
                    return (
                      <button
                        key={professional.id}
                        type="button"
                        onClick={() => onChangeProfessional(professional.id)}
                        aria-pressed={selected}
                        className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-all ${
                          selected
                            ? "border-[#C98A8A] bg-[#C98A8A]/15 text-cocoa"
                            : "border-wellness-border bg-wellness-darkBg text-cocoa hover:border-rose/50"
                        }`}
                      >
                        {professional.photo_url ? (
                          // eslint-disable-next-line @next/next/no-img-element -- foto remota del backend
                          <img
                            src={professional.photo_url}
                            alt={professional.full_name}
                            className="h-9 w-9 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-soft text-sm font-bold text-rose-deep">
                            {professional.full_name.slice(0, 1).toUpperCase()}
                          </span>
                        )}
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">
                            {professional.full_name}
                          </span>
                          <span className="block truncate text-xs text-warm-muted">
                            {professional.specialty_display}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              {!professionalsLoading &&
              !professionalsError &&
              professionals.length === 0 ? (
                <p className="rounded-lg border border-[#d8b26a]/30 bg-[#fbf3e3] px-3 py-2 text-xs text-[#8a6a2f]">
                  No hay una profesional disponible para este horario. Prueba
                  otro turno o elige &quot;Cualquier especialista disponible&quot;.
                </p>
              ) : null}
            </div>
          ) : null}

          {availability.morning.length === 0 &&
          availability.afternoon.length === 0 ? (
            <p className="rounded-lg border border-wellness-border bg-wellness-card/60 px-3 py-3 text-center text-sm text-warm-muted">
              No hay horarios disponibles para este día.
            </p>
          ) : null}

          <p className="rounded-lg border border-wellness-border bg-wellness-card/60 px-3 py-2 text-xs text-warm-muted">
            {availability.capacity > 0
              ? `${availability.capacity} camillas disponibles por turno. `
              : ""}
            {availability.block_minutes
              ? `Cada cita reserva ${availability.block_minutes} min (incluye limpieza). `
              : ""}
            La disponibilidad se actualiza en tiempo real.
          </p>
        </div>
      ) : null}
    </div>
  );
}

function ShiftPanel({
  icon,
  label,
  slots,
  selectedTime,
  onSelect,
}: {
  icon: React.ReactNode;
  label: string;
  slots: AvailabilitySlot[];
  selectedTime: string;
  onSelect: (time: string) => void;
}) {
  if (slots.length === 0) return null;
  const availableCount = slots.filter((slot) => slot.available).length;

  return (
    <div className="rounded-2xl border border-wellness-border bg-wellness-card/40 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-cocoa">
          <span className="text-[#C98A8A]">{icon}</span>
          {label}
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
            availableCount > 0
              ? "bg-rose-soft text-rose-deep"
              : "bg-sand/60 text-warm-muted"
          }`}
        >
          <Users className="h-3 w-3" aria-hidden="true" />
          {availableCount} disponibles
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
        {slots.map((slot) => (
          <SlotButton
            key={slot.time}
            slot={slot}
            selected={slot.time === selectedTime}
            onSelect={() => onSelect(slot.time)}
          />
        ))}
      </div>
    </div>
  );
}

function SlotButton({
  slot,
  selected,
  onSelect,
}: {
  slot: AvailabilitySlot;
  selected: boolean;
  onSelect: () => void;
}) {
  const disabled = !slot.available;
  const classes = disabled
    ? "cursor-not-allowed border-sand bg-sand/40 text-[#b5aca5]"
    : selected
      ? "border-[#C98A8A] bg-[#C98A8A]/20 text-cocoa shadow-lg shadow-rose/20"
      : "border-rose/40 bg-wellness-darkBg text-cocoa hover:border-[#C98A8A] hover:bg-rose/10";

  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={onSelect}
      title={
        disabled ? (slot.reason ?? "No disponible") : `Reservar a las ${slot.time}`
      }
      className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-2.5 text-sm font-semibold transition-all active:scale-[0.97] ${classes}`}
    >
      <span className={disabled ? "line-through decoration-warm-muted" : ""}>
        {slot.time}
      </span>
      {disabled ? (
        <span className="text-[10px] font-medium uppercase tracking-wide text-warm-muted">
          {slot.reason ?? "No disp."}
        </span>
      ) : (
        <span className="text-[10px] font-medium text-rose/80">
          {slot.slots_left > 1 ? `${slot.slots_left} cupos` : "1 cupo"}
        </span>
      )}
    </button>
  );
}

function AvailabilitySkeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      <div className="h-28 animate-pulse rounded-2xl border border-wellness-border bg-sand/60" />
      <div className="h-28 animate-pulse rounded-2xl border border-wellness-border bg-sand/60" />
    </div>
  );
}

function PatientStep({
  documentType,
  documentOption,
  dni,
  fullName,
  phone,
  email,
  notes,
  alertLevel,
  medicalAlerts,
  lookingUp,
  lookupMessage,
  onChangeDocumentType,
  onChangeDni,
  onLookup,
  onChangeFullName,
  onChangePhone,
  onChangeEmail,
  onChangeNotes,
  onChangeAlertLevel,
  onChangeMedicalAlerts,
}: {
  documentType: string;
  documentOption: DocumentTypeOption;
  dni: string;
  fullName: string;
  phone: string;
  email: string;
  notes: string;
  alertLevel: WellnessAlertLevel;
  medicalAlerts: string;
  lookingUp: boolean;
  lookupMessage: string | null;
  onChangeDocumentType: (value: string) => void;
  onChangeDni: (value: string) => void;
  onLookup: () => void;
  onChangeFullName: (value: string) => void;
  onChangePhone: (value: string) => void;
  onChangeEmail: (value: string) => void;
  onChangeNotes: (value: string) => void;
  onChangeAlertLevel: (value: WellnessAlertLevel) => void;
  onChangeMedicalAlerts: (value: string) => void;
}) {
  const inputClass =
    "w-full rounded-xl border border-wellness-border bg-wellness-darkBg px-3.5 py-2.5 text-sm text-cocoa placeholder:text-warm-muted focus:border-[#C98A8A]/60 focus:outline-none";
  const labelClass = "mb-1.5 block text-xs font-semibold text-warm-muted";

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-4">
        <StepTitle
          icon={<UserRound className="h-4 w-4 text-[#C98A8A]" />}
          title="Tus datos de contacto"
        />
        <div>
          <label htmlFor="bk-doc-type" className={labelClass}>
            Tipo de documento
          </label>
          <select
            id="bk-doc-type"
            value={documentType}
            onChange={(event) => onChangeDocumentType(event.target.value)}
            className={inputClass}
          >
            {DOCUMENT_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bk-dni" className={labelClass}>
            Número de documento
          </label>
          <div className="flex gap-2">
            <input
              id="bk-dni"
              inputMode={documentOption.inputMode}
              maxLength={documentOption.maxLength}
              autoComplete="off"
              value={dni}
              onChange={(event) => onChangeDni(event.target.value)}
              placeholder={documentOption.placeholder}
              className={inputClass}
            />
            {documentOption.lookup ? (
              <button
                type="button"
                onClick={onLookup}
                disabled={dni.length !== 8 || lookingUp}
                aria-label="Consultar RENIEC"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-wellness-border bg-wellness-darkBg px-3.5 text-sm font-semibold text-cocoa transition-colors hover:border-rose/50 disabled:opacity-50"
              >
                {lookingUp ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </button>
            ) : null}
          </div>
          {lookupMessage ? (
            <p className="mt-1.5 text-xs text-warm-muted">{lookupMessage}</p>
          ) : documentOption.value === "CE" ? (
            <p className="mt-1.5 text-xs text-warm-muted">
              Acepta entre 9 y 12 caracteres alfanuméricos.
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="bk-name" className={labelClass}>
            Nombre completo
          </label>
          <input
            id="bk-name"
            value={fullName}
            onChange={(event) => onChangeFullName(event.target.value)}
            placeholder="Nombres y apellidos"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="bk-phone" className={labelClass}>
            Celular / WhatsApp
          </label>
          <input
            id="bk-phone"
            inputMode="tel"
            value={phone}
            onChange={(event) => onChangePhone(event.target.value)}
            placeholder="Ej: 957123456"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="bk-email" className={labelClass}>
            Correo (opcional)
          </label>
          <input
            id="bk-email"
            type="email"
            value={email}
            onChange={(event) => onChangeEmail(event.target.value)}
            placeholder="tucorreo@ejemplo.com"
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className={labelClass}>
            Condición de salud (semáforo clínico)
          </label>
          {ALERT_OPTIONS.map((option) => {
            const active = alertLevel === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onChangeAlertLevel(option.value)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all active:scale-[0.99] ${
                  active
                    ? option.active
                    : "border-wellness-border bg-wellness-darkBg hover:border-rose/40"
                }`}
              >
                <span
                  className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${option.dot}`}
                />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-cocoa">
                    {option.emoji} {option.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-warm-muted">
                    {option.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div>
          <label htmlFor="bk-medical" className={labelClass}>
            Condiciones médicas relevantes (opcional)
          </label>
          <textarea
            id="bk-medical"
            rows={2}
            value={medicalAlerts}
            onChange={(event) => onChangeMedicalAlerts(event.target.value)}
            placeholder="Ej: hernia lumbar, embarazo, prótesis de cadera, osteoporosis..."
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="bk-notes" className={labelClass}>
            Motivo de consulta / dolor principal (opcional)
          </label>
          <textarea
            id="bk-notes"
            rows={3}
            value={notes}
            onChange={(event) => onChangeNotes(event.target.value)}
            placeholder="Ej: Dolor lumbar bajo desde hace una semana"
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}

const DEFAULT_PAYMENT_METHODS: { value: WellnessPaymentMethod; label: string }[] =
  [
    { value: "YAPE", label: "Yape" },
    { value: "PLIN", label: "Plin" },
    { value: "TRANSFERENCIA", label: "Transferencia" },
  ];

// QR de pagos empaquetado en el frontend (fallback si la empresa no configuró
// uno dinámico en el backend). El archivo vive en public/assets/img/.
// Titular: Key Cheryl Torres Perez. El query param ?v= invalida la caché del
// navegador y de la optimización de imágenes cuando se reemplaza el archivo.
const LOCAL_PAYMENT_QR = "/assets/img/qr-payment.jpeg?v=2";

function PaymentStep({
  isPackage,
  itemName,
  totalPrice,
  advanceAmount,
  onChangeAdvance,
  paymentInfo,
  paymentInfoError,
  paymentMethod,
  onChangePaymentMethod,
  operationNumber,
  onChangeOperationNumber,
  voucherFile,
  voucherPreview,
  onChangeVoucher,
  copiedPhone,
  onCopyPhone,
}: {
  isPackage: boolean;
  itemName: string;
  totalPrice: number;
  advanceAmount: string;
  onChangeAdvance: (value: string) => void;
  paymentInfo: PublicPaymentInfo | null;
  paymentInfoError: string | null;
  paymentMethod: WellnessPaymentMethod;
  onChangePaymentMethod: (value: WellnessPaymentMethod) => void;
  operationNumber: string;
  onChangeOperationNumber: (value: string) => void;
  voucherFile: File | null;
  voucherPreview: string | null;
  onChangeVoucher: (file: File | null) => void;
  copiedPhone: boolean;
  onCopyPhone: () => void;
}) {
  const inputClass =
    "w-full rounded-xl border border-wellness-border bg-wellness-darkBg px-3.5 py-2.5 text-sm text-cocoa placeholder:text-warm-muted focus:border-[#C98A8A]/60 focus:outline-none";
  const labelClass = "mb-1.5 block text-xs font-semibold text-warm-muted";
  const methods =
    paymentInfo && paymentInfo.payment_methods.length > 0
      ? paymentInfo.payment_methods
      : DEFAULT_PAYMENT_METHODS;

  return (
    <div className="space-y-4">
      <StepTitle
        icon={<QrCode className="h-4 w-4 text-[#C98A8A]" />}
        title="Pago del adelanto (50%)"
      />

      <div className="grid gap-4 md:grid-cols-2">
        {/* Columna izquierda: resumen + QR */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-rose/20 bg-rose-soft/50 p-4">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-warm-gray">
                {isPackage ? "Paquete" : "Servicio"}:{" "}
                <span className="font-semibold text-cocoa">{itemName}</span>
              </span>
            </div>
            <div className="mt-3 flex items-end justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-warm-muted">
                  Total
                </p>
                <p className="text-lg font-bold text-cocoa">
                  {formatSoles(totalPrice)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-wide text-warm-muted">
                  Adelanto a pagar
                </p>
                <p className="text-lg font-bold text-[#C98A8A]">
                  {formatSoles(Number(advanceAmount) || 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center rounded-2xl border border-wellness-border bg-wellness-card/60 p-4">
            <div className="w-64 max-w-full overflow-hidden rounded-2xl border border-rose/30 bg-white shadow-lg shadow-[#c98a8a]/15 sm:w-72">
              {/* eslint-disable-next-line @next/next/no-img-element -- QR remoto del backend o asset local */}
              <img
                src={paymentInfo?.qr_url ?? LOCAL_PAYMENT_QR}
                alt="QR de Pago Yape - Key Cheryl Torres Perez"
                className="block h-auto w-full object-cover"
              />
            </div>

            <a
              href={paymentInfo?.qr_url ?? LOCAL_PAYMENT_QR}
              download="qr-pago-quiropraxia.jpeg"
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#C98A8A]/40 bg-[#C98A8A]/10 px-3.5 py-1.5 text-xs font-semibold text-[#C98A8A] transition-colors hover:bg-[#C98A8A]/20"
            >
              <Download className="h-3.5 w-3.5" />
              Descargar QR
            </a>

            {paymentInfo?.account_holder ? (
              <p className="mt-3 text-center text-sm text-warm-gray">
                Titular:{" "}
                <strong className="font-bold text-cocoa">
                  {paymentInfo.account_holder}
                </strong>
              </p>
            ) : null}

            {paymentInfo?.phone ? (
              <button
                type="button"
                onClick={onCopyPhone}
                className="mt-2 inline-flex items-center gap-2 rounded-full bg-rose/10 px-3 py-1.5 text-xs font-semibold text-rose-deep transition-colors hover:bg-rose/20"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedPhone ? "¡Número copiado!" : paymentInfo.phone}
              </button>
            ) : null}

            {paymentInfo?.bank_info ? (
              <p className="mt-2 whitespace-pre-line text-center text-xs text-warm-muted">
                {paymentInfo.bank_info}
              </p>
            ) : null}
          </div>

          <p className="rounded-lg border border-wellness-border bg-wellness-card/60 px-3 py-2 text-xs text-warm-muted">
            Escanea el código QR desde tu app bancaria o transfiere al número
            indicado. Luego registra tu número de operación y adjunta tu
            comprobante.
          </p>
        </div>

        {/* Columna derecha: validación del pago */}
        <div className="space-y-4">
          <div>
            <label className={labelClass}>Medio de pago</label>
            <div className="flex flex-wrap gap-2">
              {methods.map((method) => {
                const active = method.value === paymentMethod;
                return (
                  <button
                    key={method.value}
                    type="button"
                    onClick={() => onChangePaymentMethod(method.value)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all active:scale-[0.96] ${
                      active
                        ? "border-[#C98A8A]/60 bg-[#C98A8A]/15 text-cocoa shadow-sm shadow-rose/20"
                        : "border-wellness-border bg-wellness-card/60 text-warm-gray hover:border-[#C98A8A]/40"
                    }`}
                  >
                    {method.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="bk-advance" className={labelClass}>
              Monto del adelanto (S/)
            </label>
            <input
              id="bk-advance"
              inputMode="decimal"
              value={advanceAmount}
              onChange={(event) =>
                onChangeAdvance(event.target.value.replace(/[^0-9.]/g, ""))
              }
              placeholder="0.00"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="bk-op" className={labelClass}>
              Número de operación <span className="text-red-300">*</span>
            </label>
            <input
              id="bk-op"
              inputMode="numeric"
              value={operationNumber}
              onChange={(event) =>
                onChangeOperationNumber(
                  event.target.value.replace(/[^0-9A-Za-z-]/g, "").slice(0, 20),
                )
              }
              placeholder="Ej: 01234567"
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-warm-muted">
              Aparece en tu app de Yape/Plin o en la constancia de transferencia.
            </p>
          </div>

          <div>
            <label className={labelClass}>
              Comprobante / voucher (opcional pero recomendado)
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-sand-deep bg-wellness-darkBg px-4 py-5 text-center transition-colors hover:border-[#C98A8A]/50">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) =>
                  onChangeVoucher(event.target.files?.[0] ?? null)
                }
              />
              {voucherPreview ? (
                // eslint-disable-next-line @next/next/no-img-element -- preview local del voucher
                <img
                  src={voucherPreview}
                  alt="Vista previa del voucher"
                  className="h-28 rounded-lg border border-sand object-contain"
                />
              ) : (
                <>
                  <ImagePlus className="h-6 w-6 text-[#C98A8A]" />
                  <span className="text-xs text-warm-gray">
                    Adjunta la captura de tu pago
                  </span>
                </>
              )}
              {voucherFile ? (
                <span className="inline-flex items-center gap-1 text-[11px] text-warm-muted">
                  <Upload className="h-3 w-3" />
                  {voucherFile.name}
                </span>
              ) : null}
            </label>
          </div>

          {paymentInfoError ? (
            <p className="rounded-lg border border-[#d8b26a]/40 bg-[#fbf3e3] px-3 py-2 text-xs text-[#8a6a2f]">
              {paymentInfoError}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function SuccessStep({
  isPackage,
  operationNumber,
}: {
  isPackage: boolean;
  operationNumber: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="animate-glow-pulse grid h-16 w-16 place-items-center rounded-full bg-rose-soft text-rose-deep">
        <CircleCheckBig className="h-8 w-8" />
      </span>
      <h4 className="text-xl font-bold text-cocoa">
        {isPackage
          ? "¡Tu paquete ha sido solicitado!"
          : "¡Tu solicitud ha sido registrada!"}
      </h4>
      <p className="max-w-md text-sm leading-relaxed text-warm-gray">
        {operationNumber
          ? `¡Reserva recibida! Registramos tu comprobante con N° de operación ${operationNumber}. `
          : ""}
        {isPackage
          ? "Nuestro equipo verificará tu pago y te confirmará por WhatsApp para coordinar la fecha de tu primera sesión."
          : "Nuestro equipo verificará tu pago y te confirmará por WhatsApp."}
      </p>
    </div>
  );
}
