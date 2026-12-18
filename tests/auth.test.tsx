import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFakeSupabase } from "./fakeSupabase";
import { renderApp } from "./renderApp";

const fake = vi.hoisted(() => ({ current: null as ReturnType<typeof createFakeSupabase> | null }));

vi.mock("@/lib/supabase", async () => {
  const { createFakeSupabase } = await import("./fakeSupabase");
  fake.current = createFakeSupabase();
  return { supabase: fake.current.client, isSupabaseConfigured: true };
});

const supa = () => fake.current!;

beforeEach(() => {
  vi.clearAllMocks();
  supa().signedOut();
});

describe("login form", () => {
  it("submits the credentials and shows a friendly error when sign-in fails", async () => {
    supa().client.auth.signInWithPassword.mockResolvedValueOnce({
      data: {},
      error: { code: "invalid_credentials", message: "Invalid login credentials" },
    });
    renderApp("/login");

    await userEvent.type(await screen.findByLabelText("Email address"), "someone@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "wrong-password");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(supa().client.auth.signInWithPassword).toHaveBeenCalledWith({
      email: "someone@example.com",
      password: "wrong-password",
    });
    expect(await screen.findByRole("alert")).toHaveTextContent("Incorrect email or password.");
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
  });

  it("only offers email and password sign-in", async () => {
    renderApp("/login");
    await screen.findByLabelText("Email address");
    expect(screen.queryByText(/forgot password/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /google/i })).not.toBeInTheDocument();
  });
});

describe("route protection", () => {
  it("redirects a signed-out user from a protected route to login", async () => {
    renderApp("/employee");
    expect(await screen.findByLabelText("Email address")).toBeInTheDocument();
    expect(screen.queryByText(/employee area/i)).not.toBeInTheDocument();
  });

  it("shows an unauthorized screen to an employee opening a manager-only route", async () => {
    supa().signedInAs("employee");
    renderApp("/manager");
    expect(await screen.findByText("Not authorized")).toBeInTheDocument();
    expect(screen.queryByText(/signed in as the manager/i)).not.toBeInTheDocument();
  });

  it("lets the manager open manager-only routes", async () => {
    supa().signedInAs("manager");
    renderApp("/manager");
    expect(await screen.findByText(/signed in as the manager/i)).toBeInTheDocument();
  });

  it("sends each role to its own start page", async () => {
    supa().signedInAs("employee");
    renderApp("/");
    expect(await screen.findByText(/your employee tools/i)).toBeInTheDocument();
  });
});

describe("role-based navigation", () => {
  it("hides manager navigation from employees", async () => {
    supa().signedInAs("employee");
    renderApp("/employee");
    const nav = await screen.findByRole("navigation", { name: "Main" });
    expect(nav).toHaveTextContent("Employee area");
    expect(nav).not.toHaveTextContent("Manager area");
  });

  it("shows manager navigation to the manager", async () => {
    supa().signedInAs("manager");
    renderApp("/manager");
    const nav = await screen.findByRole("navigation", { name: "Main" });
    expect(nav).toHaveTextContent("Manager area");
  });
});

describe("missing or invalid role", () => {
  it.each([
    ["no profile row", null],
    ["unknown role value", "admin"],
  ])("blocks protected content when there is %s", async (_label, role) => {
    supa().signedInAs(role);
    renderApp("/employee");
    expect(await screen.findByText("Access not configured")).toBeInTheDocument();
    expect(screen.queryByText(/your employee tools/i)).not.toBeInTheDocument();
  });
});

describe("loading and sign-out", () => {
  it("shows a loading state while the role is being resolved", async () => {
    supa().signedInAs("manager");
    supa().profileNeverLoads();
    renderApp("/manager");
    expect(await screen.findByRole("status")).toHaveTextContent("Loading");
    expect(screen.queryByText(/signed in as the manager/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Email address")).not.toBeInTheDocument();
  });

  it("clears the session and returns to login on sign-out", async () => {
    supa().signedInAs("employee");
    renderApp("/employee");
    await userEvent.click(await screen.findByRole("button", { name: "Sign out" }));

    expect(supa().client.auth.signOut).toHaveBeenCalled();
    expect(await screen.findByLabelText("Email address")).toBeInTheDocument();
    expect(screen.queryByText(/your employee tools/i)).not.toBeInTheDocument();
  });
});
