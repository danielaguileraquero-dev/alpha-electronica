import { vi } from "vitest";

// Los tests no envían nada a Sentry: el SDK se sustituye por funciones vacías.
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
