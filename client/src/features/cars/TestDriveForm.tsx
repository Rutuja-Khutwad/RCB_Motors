import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  TEST_DRIVE_VISIT_TYPE_LABELS,
  TEST_DRIVE_VISIT_TYPES,
  testDriveCreateSchema,
  type TestDriveCreateInput
} from "@rcbmotors/shared";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Textarea } from "../../components/ui/Textarea";
import { z } from "zod";
import { useFormLoadedAt } from "../../hooks/useFormLoadedAt";
import { apiPost } from "../../lib/api";
import { fieldErrorsFrom } from "../../lib/errors";
import { formatTimeSlot, indianDateTimeParts } from "../../lib/format";
import { cn } from "../../lib/utils";

const createdParser = {
  parse: (value: unknown) => z.object({ id: z.string(), success: z.boolean() }).parse(value)
};

const TIME_SLOTS = [
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00"
];

function todayIso(): string {
  const parts = indianDateTimeParts(new Date());
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export interface TestDriveShowroomOption {
  id: string;
  name: string;
  city?: string;
}

export function TestDriveForm({
  car,
  showrooms,
  onDone,
  preferredShowroomId
}: {
  car: { id: string; title: string; stockId: string; showroomId?: string; showroomName?: string };
  showrooms?: TestDriveShowroomOption[];
  onDone?: () => void;
  /** Showroom deep-linked from the showrooms page (?showroom=…); honoured once. */
  preferredShowroomId?: string;
}) {
  const formLoadedAt = useFormLoadedAt();
  const showroomOptions: TestDriveShowroomOption[] = useMemo(
    () =>
      showrooms && showrooms.length > 0
        ? showrooms
        : car.showroomId
          ? [{ id: car.showroomId, name: car.showroomName ?? "The car's showroom" }]
          : [],
    [showrooms, car.showroomId, car.showroomName]
  );

  const showroomTouched = useRef(false);
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getValues,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<TestDriveCreateInput>({
    resolver: zodResolver(testDriveCreateSchema),
    defaultValues: {
      carId: car.id,
      name: "",
      phone: "",
      email: "",
      preferredDate: todayIso(),
      preferredTime: "11:00",
      visitType: "SHOWROOM",
      showroomId: showroomOptions[0]?.id ?? "",
      notes: "",
      website: "",
      formLoadedAt
    }
  });

  const visitType = watch("visitType");

  // Apply the preferred/car showroom once options are known (they may load
  // after mount), unless the visitor has already chosen one themselves.
  useEffect(() => {
    if (showroomTouched.current || showroomOptions.length === 0) return;
    const inOptions = (id: string | undefined) =>
      id !== undefined && showroomOptions.some((option) => option.id === id) ? id : undefined;
    const preferred =
      inOptions(preferredShowroomId) ?? inOptions(car.showroomId) ?? showroomOptions[0]?.id;
    if (preferred && getValues("showroomId") !== preferred) {
      setValue("showroomId", preferred, { shouldValidate: false });
    }
  }, [showroomOptions, preferredShowroomId, car.showroomId, getValues, setValue]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await apiPost("/leads/test-drives", values, createdParser);
      toast.success("Test drive request received. We will confirm your slot shortly.");
      onDone?.();
    } catch (error) {
      const fieldErrors = fieldErrorsFrom(error);
      for (const [field, message] of Object.entries(fieldErrors)) {
        setError(field as keyof TestDriveCreateInput, { message });
      }
      toast.error(
        error instanceof Error ? error.message : "The test drive request could not be sent."
      );
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      <p className="text-sm text-muted">
        Book a test drive for the{" "}
        <span className="font-medium text-foreground">
          {car.title} ({car.stockId})
        </span>
        . We confirm every slot by phone before the visit.
      </p>
      <Input
        label="Your name"
        autoComplete="name"
        placeholder="Your name"
        error={errors.name?.message}
        {...register("name")}
      />
      <Input
        label="Mobile number"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="10-digit mobile number"
        error={errors.phone?.message}
        {...register("phone")}
      />
      <Input
        label="Email (optional)"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email")}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Preferred date"
          type="date"
          min={todayIso()}
          error={errors.preferredDate?.message}
          {...register("preferredDate")}
        />
        <Select label="Preferred time" error={errors.preferredTime?.message} {...register("preferredTime")}>
          {TIME_SLOTS.map((slot) => (
            <option key={slot} value={slot}>
              {formatTimeSlot(slot)}
            </option>
          ))}
        </Select>
      </div>

      <fieldset>
        <legend className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted">
          Where should the test drive happen?
        </legend>
        <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Test drive location">
          {TEST_DRIVE_VISIT_TYPES.map((value) => {
            const active = visitType === value;
            return (
              <label
                key={value}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm transition-colors",
                  active
                    ? "border-gold bg-gold/10 font-medium text-foreground"
                    : "border-line/15 bg-surface-raised/70 text-muted hover:border-gold/40 hover:text-foreground"
                )}
              >
                <input
                  type="radio"
                  value={value}
                  className="h-4 w-4 accent-gold"
                  {...register("visitType")}
                />
                {TEST_DRIVE_VISIT_TYPE_LABELS[value]}
              </label>
            );
          })}
        </div>
        {errors.visitType ? (
          <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.visitType.message}</p>
        ) : null}
      </fieldset>

      {visitType === "SHOWROOM" ? (
        <Select
          label="Showroom"
          error={errors.showroomId?.message}
          hint={showroomOptions.length === 0 ? "We will confirm the showroom when we call." : undefined}
          {...register("showroomId", {
            onChange: () => {
              showroomTouched.current = true;
            }
          })}
        >
          {showroomOptions.length === 0 ? (
            <option value="">Choose a showroom</option>
          ) : null}
          {showroomOptions.map((showroom) => (
            <option key={showroom.id} value={showroom.id}>
              {showroom.name}
              {showroom.city ? ` — ${showroom.city}` : ""}
            </option>
          ))}
        </Select>
      ) : (
        <p className="rounded-xl border border-line/15 bg-surface-raised/70 px-4 py-3 text-xs leading-relaxed text-muted">
          For a home visit, tell us your address or locality in the notes and we will confirm the
          time and documents to carry by phone.
        </p>
      )}

      <Textarea
        id="test-drive-notes"
        label="Notes (optional)"
        rows={3}
        placeholder="Anything we should prepare for your visit"
        error={errors.notes?.message}
        {...register("notes")}
      />
      {/* Honeypot: hidden from people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>
      <input type="hidden" {...register("formLoadedAt")} />
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        <CalendarCheck aria-hidden="true" className="h-4 w-4" />
        {isSubmitting ? "Booking…" : "Request test drive"}
      </Button>
    </form>
  );
}
