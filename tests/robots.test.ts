import { expect, it } from "vitest";
import { mayRead } from "@/lib/robots";

const file = `User-agent: *
Disallow: /admin/
Allow: /admin/help
Disallow: /*.pdf$

User-agent: LumiBot
User-agent: OtherBot
Disallow: /private
`;

it("follows the general rules", () => {
  expect(mayRead(file, "/en/housing/", "SomeBot")).toBe(true);
  expect(mayRead(file, "/admin/users", "SomeBot")).toBe(false);
  expect(mayRead(file, "/admin/help", "SomeBot")).toBe(true);
  expect(mayRead(file, "/files/a.pdf", "SomeBot")).toBe(false);
});

it("follows rules written for Lumi by name", () => {
  expect(mayRead(file, "/private/a", "LumiBot")).toBe(false);
  expect(mayRead(file, "/admin/users", "LumiBot")).toBe(true);
});

it("stays out when a site closes everything, and reads an empty file as open", () => {
  expect(mayRead("User-agent: *\nDisallow: /", "/en/", "LumiBot")).toBe(false);
  expect(mayRead("User-agent: *\nDisallow:", "/en/", "LumiBot")).toBe(true);
  expect(mayRead("", "/en/", "LumiBot")).toBe(true);
});
