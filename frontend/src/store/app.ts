import { useSyncExternalStore } from "react";

export type UserRole = "rider" | "driver" | null;
export type OfferStatus = "pending" | "accepted" | "closed";
export type TripStatus = "idle" | "on_the_way" | "ongoing" | "completed";
export type Language = "en" | "ar";

export interface RideRequest {
  id: string;
  from_text: string;
  to_text: string;
  proposed_price: number;
  estimated_minutes: number;
  notes?: string | null;
  country_id: string;
  expires_at?: string | null;
  created_at?: string;
}

export interface RideOffer {
  id: string;
  amount: number;
  message?: string | null;
  driver_id?: string;
  driver_name?: string;
  status: OfferStatus;
  created_at?: string;
  expires_at?: string | null;
}

export interface TripSummary {
  id: string;
  status: TripStatus;
  driver_name?: string;
  vehicle_plate?: string;
  started_at?: string;
  completed_at?: string;
}

export interface ToastMessage {
  id: number;
  type: "success" | "error" | "info";
  message: string;
}

interface RiderState {
  ride?: RideRequest;
  offers: RideOffer[];
  acceptedOfferId?: string;
  trip?: TripSummary;
}

interface DriverState {
  online: boolean;
  country_id?: string;
  lat?: number;
  lng?: number;
  inbox: RideRequest[];
  activeRideId?: string;
  activeOfferId?: string;
  trip?: TripSummary;
}

interface AppState {
  role: UserRole;
  token: string | null;
  language: Language;
  toasts: ToastMessage[];
  rider: RiderState;
  driver: DriverState;
}

type Listener = () => void;

type PartialState = Partial<AppState> | ((state: AppState) => Partial<AppState>);

class AppStore {
  private state: AppState;
  private listeners: Set<Listener> = new Set();
  private toastId = 0;

  constructor() {
    const persistedRole = (localStorage.getItem("indrive.role") as UserRole | null) ?? null;
    const persistedToken = localStorage.getItem("indrive.token");
    const persistedLanguage = (localStorage.getItem("indrive.lang") as Language | null) ?? "en";
    const persistedRide = localStorage.getItem("indrive.rider.ride");
    const riderRide = persistedRide ? (JSON.parse(persistedRide) as RideRequest) : undefined;

    const persistedRiderTrip = localStorage.getItem("indrive.rider.trip");
    const riderTrip = persistedRiderTrip ? (JSON.parse(persistedRiderTrip) as TripSummary) : undefined;

    const persistedDriverTrip = localStorage.getItem("indrive.driver.trip");
    const driverTrip = persistedDriverTrip ? (JSON.parse(persistedDriverTrip) as TripSummary) : undefined;

    this.state = {
      role: persistedRole,
      token: persistedToken,
      language: persistedLanguage ?? "en",
      toasts: [],
      rider: {
        ride: riderRide,
        offers: [],
        acceptedOfferId: undefined,
        trip: riderTrip,
      },
      driver: {
        online: false,
        inbox: [],
        trip: driverTrip,
      },
    };
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getState(): AppState {
    return this.state;
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  setState(partial: PartialState): void {
    const nextPartial = typeof partial === "function" ? partial(this.state) : partial;
    this.state = { ...this.state, ...nextPartial };
    this.persist();
    this.emit();
  }

  private persist(): void {
    const { role, token, language, rider, driver } = this.state;
    if (role) {
      localStorage.setItem("indrive.role", role);
    } else {
      localStorage.removeItem("indrive.role");
    }

    if (token) {
      localStorage.setItem("indrive.token", token);
    } else {
      localStorage.removeItem("indrive.token");
    }

    localStorage.setItem("indrive.lang", language);

    if (rider.ride) {
      localStorage.setItem("indrive.rider.ride", JSON.stringify(rider.ride));
    } else {
      localStorage.removeItem("indrive.rider.ride");
    }

    if (rider.trip) {
      localStorage.setItem("indrive.rider.trip", JSON.stringify(rider.trip));
    } else {
      localStorage.removeItem("indrive.rider.trip");
    }

    if (driver.trip) {
      localStorage.setItem("indrive.driver.trip", JSON.stringify(driver.trip));
    } else {
      localStorage.removeItem("indrive.driver.trip");
    }
  }

  addToast(type: ToastMessage["type"], message: string): void {
    const id = ++this.toastId;
    this.state = {
      ...this.state,
      toasts: [...this.state.toasts, { id, type, message }],
    };
    this.emit();

    window.setTimeout(() => {
      this.removeToast(id);
    }, 5000);
  }

  removeToast(id: number): void {
    this.state = {
      ...this.state,
      toasts: this.state.toasts.filter((toast) => toast.id !== id),
    };
    this.emit();
  }
}

const store = new AppStore();

export function useAppStore<T>(selector: (state: AppState) => T): T {
  return useSyncExternalStore(
    (listener) => store.subscribe(listener),
    () => selector(store.getState()),
    () => selector(store.getState())
  );
}

export function getAppState(): AppState {
  return store.getState();
}

export function updateAppState(partial: PartialState): void {
  store.setState(partial);
}

export function pushToast(type: ToastMessage["type"], message: string): void {
  store.addToast(type, message);
}

export function dismissToast(id: number): void {
  store.removeToast(id);
}

export function setRole(role: UserRole): void {
  updateAppState({ role });
}

export function setToken(token: string | null): void {
  updateAppState({ token });
}

export function setLanguage(language: Language): void {
  updateAppState({ language });
}

export function setRiderRide(ride?: RideRequest): void {
  updateAppState((state) => ({
    rider: {
      ...state.rider,
      ride,
      offers: ride ? state.rider.offers : [],
      acceptedOfferId: undefined,
      trip: ride ? state.rider.trip : undefined,
    },
  }));
}

export function setRiderOffers(offers: RideOffer[]): void {
  updateAppState((state) => ({
    rider: {
      ...state.rider,
      offers,
    },
  }));
}

export function addRiderOffer(offer: RideOffer): void {
  updateAppState((state) => ({
    rider: {
      ...state.rider,
      offers: [
        ...state.rider.offers.filter((item) => item.id !== offer.id),
        offer,
      ],
    },
  }));
}

export function closeRiderOffer(offerId: string): void {
  updateAppState((state) => ({
    rider: {
      ...state.rider,
      offers: state.rider.offers.map((offer) =>
        offer.id === offerId ? { ...offer, status: "closed" } : offer
      ),
    },
  }));
}

export function setAcceptedOffer(offerId: string, trip?: TripSummary): void {
  updateAppState((state) => ({
    rider: {
      ...state.rider,
      acceptedOfferId: offerId,
      trip: trip ?? state.rider.trip,
    },
  }));
}

export function setRiderTrip(trip?: TripSummary): void {
  updateAppState((state) => ({
    rider: {
      ...state.rider,
      trip,
    },
  }));
}

export function updateRiderTripStatus(status: TripStatus): void {
  updateAppState((state) => ({
    rider: {
      ...state.rider,
      trip: state.rider.trip ? { ...state.rider.trip, status } : undefined,
    },
  }));
}

export function resetRiderFlow(): void {
  updateAppState((state) => ({
    rider: {
      ride: undefined,
      offers: [],
      acceptedOfferId: undefined,
      trip: state.rider.trip,
    },
  }));
}

export function setDriverOnline(payload: {
  country_id: string;
  lat: number;
  lng: number;
}): void {
  updateAppState((state) => ({
    driver: {
      ...state.driver,
      online: true,
      country_id: payload.country_id,
      lat: payload.lat,
      lng: payload.lng,
    },
  }));
}

export function setDriverOffline(): void {
  updateAppState((state) => ({
    driver: {
      ...state.driver,
      online: false,
      inbox: [],
      activeRideId: undefined,
      activeOfferId: undefined,
    },
  }));
}

export function addDriverInboxRide(ride: RideRequest): void {
  updateAppState((state) => ({
    driver: {
      ...state.driver,
      inbox: [ride, ...state.driver.inbox.filter((item) => item.id !== ride.id)],
    },
  }));
}

export function clearDriverInbox(): void {
  updateAppState((state) => ({
    driver: {
      ...state.driver,
      inbox: [],
    },
  }));
}

export function removeDriverInboxRide(rideId: string): void {
  updateAppState((state) => ({
    driver: {
      ...state.driver,
      inbox: state.driver.inbox.filter((ride) => ride.id !== rideId),
    },
  }));
}

export function setDriverActiveRide(rideId: string | undefined): void {
  updateAppState((state) => ({
    driver: {
      ...state.driver,
      activeRideId: rideId,
    },
  }));
}

export function setDriverOffer(offerId: string | undefined): void {
  updateAppState((state) => ({
    driver: {
      ...state.driver,
      activeOfferId: offerId,
    },
  }));
}

export function setDriverTrip(trip?: TripSummary): void {
  updateAppState((state) => ({
    driver: {
      ...state.driver,
      trip,
    },
  }));
}

export function updateDriverTripStatus(status: TripStatus): void {
  updateAppState((state) => ({
    driver: {
      ...state.driver,
      trip: state.driver.trip ? { ...state.driver.trip, status } : undefined,
    },
  }));
}
