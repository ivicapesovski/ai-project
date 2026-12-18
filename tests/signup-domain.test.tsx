import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { isAllowedSignupEmail } from "@/auth/signupPolicy";
import { createFakeSupabase } from "./fakeSupabase";
import { renderApp } from "./renderApp";

const fake = vi.hoisted(() => ({ current: null as ReturnType<typeof createFakeSupabase> | null }));

vi.mock("@/lib/supabase", async () => {
  const { createFakeSupabase } = await import("./fakeSupabase");
  fake.current = createFakeSupabase();
  return { supabase: fake.current.client, isSupabaseConfigured: true };
});

const supa = () => fake.current!;

async function fillSignUp(email: string) {
  renderApp("/login");
  await userEvent.click(await screen.findByRole("button", { name: "Sign up" }));
  await userEvent.type(await screen.findByLabelText("Full name"), "New Person");
  await userEvent.type(screen.getByLabelText("Email address"), email);
  await userEvent.type(screen.getByLabelText("Password"), "Secret-123");
  await userEvent.type(screen.getByLabelText("Confirm password"), "Secret-123");
  await userEvent.click(screen.getByRole("checkbox", { name: /terms/i }));
  await userEvent.click(screen.getByRole("button", { name: "Create account" }));
}

beforeEach(() => {
  vi.clearAllMocks();
  supa().signedOut();
});

describe("sign-up email domain", () => {
  it("accepts only @brainster.co addresses", () => {
    expect(isAllowedSignupEmail("ana@brainster.co")).toBe(true);
    expect(isAllowedSignupEmail("  Ana@Brainster.CO ")).toBe(true);
    expect(isAllowedSignupEmail("ana@gmail.com")).toBe(false);
    expect(isAllowedSignupEmail("ana@brainster.co.evil.com")).toBe(false);
    expect(isAllowedSignupEmail("ana@notbrainster.co")).toBe(false);
  });

  it("rejects other domains without contacting Supabase", async () => {
    await fillSignUp("someone@gmail.com");
    expect(await screen.findByRole("alert")).toHaveTextContent("Only @brainster.co email addresses can sign up.");
    expect(supa().client.auth.signUp).not.toHaveBeenCalled();
  });

  it("signs up a @brainster.co address", async () => {
    await fillSignUp("someone@brainster.co");
    expect(await screen.findByRole("status")).toHaveTextContent(/account created/i);
    expect(supa().client.auth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({ email: "someone@brainster.co" }),
    );
  });

  it("shows the domain message when the database blocks the sign-up", async () => {
    supa().client.auth.signUp.mockResolvedValueOnce({
      data: { session: null },
      error: { message: "Database error saving new user" },
    } as never);
    await fillSignUp("someone@brainster.co");
    expect(await screen.findByRole("alert")).toHaveTextContent("Only @brainster.co email addresses can sign up.");
  });
});
