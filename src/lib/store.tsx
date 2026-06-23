"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { buildSeedBookings, TODAY } from "./mockData";
import { SCOPES } from "./resources";
import { orchestrate, scoreCancellationRisk, prepScore, initialGates, toMin, toHHMM } from "./engine";
import { getProcedure } from "./procedures";
import type { Booking, Scope, ScopeStatus, OrchestrationResult, Patient } from "./types";

interface NewBookingInput {
  patient: Patient;
  procedureId: string;
  provider: string;
  date: string;
  start: string;
}

interface StoreShape {
  bookings: Booking[];
  scopes: Scope[];
  today: string;
  getBooking: (id: string) => Booking | undefined;
  confirmBooking: (id: string) => OrchestrationResult;
  createBooking: (input: NewBookingInput) => { booking: Booking; result: OrchestrationResult };
  previewOrchestration: (input: NewBookingInput) => OrchestrationResult;
  setScopeStatus: (id: string, status: ScopeStatus) => void;
  promoteFromWaitlist: (id: string) => OrchestrationResult;
  logIntervention: (id: string, outcome: string) => void;
  sendReminder: (id: string) => void;
}

const StoreContext = createContext<StoreShape | null>(null);

let counter = 2408;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>(() => buildSeedBookings());
  const [scopes, setScopes] = useState<Scope[]>(() => SCOPES.map((s) => ({ ...s })));

  const getBooking = useCallback((id: string) => bookings.find((b) => b.id === id), [bookings]);

  const applyReservation = useCallback((booking: Booking, result: OrchestrationResult): Booking => {
    if (!result.ok || !result.reservation) return booking;
    const gates = booking.gates.map((g) =>
      g.key === "resources"
        ? {
            ...g,
            state: "passed" as const,
            status: "Reserved",
            detail: `${result.reservation!.scopeId} reserved for ${result.reservation!.roomId} at ${booking.start}.`,
          }
        : g,
    );
    const updated: Booking = {
      ...booking,
      status: "Confirmed",
      roomId: result.reservation.roomId,
      scopeId: result.reservation.scopeId,
      anesthesiaId: result.reservation.anesthesiaId,
      nurseIds: result.reservation.nurseIds,
      gates,
    };
    updated.prepScore = prepScore(gates);
    updated.cancellationRisk = scoreCancellationRisk(updated);
    return updated;
  }, []);

  const confirmBooking = useCallback(
    (id: string): OrchestrationResult => {
      const booking = bookings.find((b) => b.id === id);
      if (!booking) return { ok: false, conflicts: [{ resource: "Room", blocked: true, reason: "Booking not found" }] };
      const result = orchestrate(booking, bookings, scopes);
      if (result.ok) {
        setBookings((prev) => prev.map((b) => (b.id === id ? applyReservation(b, result) : b)));
        if (result.reservation) {
          setScopes((prev) =>
            prev.map((s) => (s.id === result.reservation!.scopeId ? { ...s, status: "In Use", location: result.reservation!.roomId } : s)),
          );
        }
      }
      return result;
    },
    [bookings, scopes, applyReservation],
  );

  const previewOrchestration = useCallback(
    (input: NewBookingInput): OrchestrationResult => {
      const proc = getProcedure(input.procedureId);
      if (!proc) return { ok: false, conflicts: [{ resource: "Room", blocked: true, reason: "Pick a procedure" }] };
      const probe: Booking = {
        id: "probe",
        patient: input.patient,
        procedureId: input.procedureId,
        provider: input.provider,
        date: input.date,
        start: input.start,
        durationMin: proc.defaultDurationMin,
        status: "Draft",
        nurseIds: [],
        gates: initialGates(proc),
        cancellationRisk: { level: "Low", confidence: 0.8, reason: "" },
        prepScore: 0,
        comms: [],
        interventions: [],
        createdAt: TODAY,
      };
      return orchestrate(probe, bookings, scopes);
    },
    [bookings, scopes],
  );

  const createBooking = useCallback(
    (input: NewBookingInput) => {
      const proc = getProcedure(input.procedureId)!;
      const id = `BK-${counter++}`;
      const gates = initialGates(proc);
      let booking: Booking = {
        id,
        patient: input.patient,
        procedureId: input.procedureId,
        provider: input.provider,
        date: input.date,
        start: input.start,
        durationMin: proc.defaultDurationMin,
        status: "Pending",
        nurseIds: [],
        gates,
        cancellationRisk: { level: "Low", confidence: 0.8, reason: "" },
        prepScore: prepScore(gates),
        comms: [
          { id: "c1", at: `${TODAY}T00:00:00`, channel: "SMS", direction: "out", label: "Booking confirmation", body: "Your procedure has been booked.", status: "delivered" },
          { id: "c2", at: `${TODAY}T00:00:00`, channel: "Email", direction: "out", label: "Prep instructions", body: "Personalized prep instructions sent.", status: "delivered" },
        ],
        interventions: [],
        createdAt: `${TODAY}T00:00:00`,
      };
      const result = orchestrate(booking, bookings, scopes);
      if (result.ok) booking = applyReservation(booking, result);
      booking.cancellationRisk = scoreCancellationRisk(booking);
      setBookings((prev) => [...prev, booking]);
      if (result.ok && result.reservation) {
        setScopes((prev) =>
          prev.map((s) => (s.id === result.reservation!.scopeId ? { ...s, status: "In Use", location: result.reservation!.roomId } : s)),
        );
      }
      return { booking, result };
    },
    [bookings, scopes, applyReservation],
  );

  const promoteFromWaitlist = useCallback((id: string) => confirmBooking(id), [confirmBooking]);

  const setScopeStatus = useCallback((id: string, status: ScopeStatus) => {
    setScopes((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const next: Scope = { ...s, status };
        if (status === "In Reprocessing") {
          next.reprocessingEtaMin = 40;
          next.location = "Reprocessing Suite · AER-1";
        }
        if (status === "Clean") {
          next.reprocessingEtaMin = undefined;
          next.location = "Storage Cabinet";
          next.lastReprocessed = `${TODAY}T00:00:00`;
        }
        if (status === "Dirty") next.location = "Soiled Utility";
        if (status === "In Repair") {
          next.location = "Repair";
          next.societyCompliant = false;
        }
        return next;
      }),
    );
  }, []);

  const logIntervention = useCallback((id: string, outcome: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, interventions: [...b.interventions, { at: `${TODAY}T00:00:00`, by: "Charge Nurse", outcome }] }
          : b,
      ),
    );
  }, []);

  const sendReminder = useCallback((id: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              comms: [
                ...b.comms,
                { id: `c${b.comms.length + 1}`, at: `${TODAY}T00:00:00`, channel: "SMS", direction: "out", label: "Manual reminder", body: "Reminder sent by care team.", status: "delivered" },
              ],
            }
          : b,
      ),
    );
  }, []);

  const value = useMemo<StoreShape>(
    () => ({
      bookings,
      scopes,
      today: TODAY,
      getBooking,
      confirmBooking,
      createBooking,
      previewOrchestration,
      setScopeStatus,
      promoteFromWaitlist,
      logIntervention,
      sendReminder,
    }),
    [bookings, scopes, getBooking, confirmBooking, createBooking, previewOrchestration, setScopeStatus, promoteFromWaitlist, logIntervention, sendReminder],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreShape {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export { toMin, toHHMM };
