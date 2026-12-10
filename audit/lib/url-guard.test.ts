import { test } from "node:test";
import assert from "node:assert/strict";
import { checkUrlSyntax, isPrivateIp, UnsafeUrlError } from "./url-guard";

test("accepts public https and bare domains", () => {
  assert.equal(checkUrlSyntax("https://cal.com/pricing").href, "https://cal.com/pricing");
  assert.equal(checkUrlSyntax("plausible.io").href, "https://plausible.io/");
});

test("rejects non-http schemes, localhost, IPs, internal names, credentials, odd ports", () => {
  for (const bad of [
    "file:///etc/passwd",
    "javascript:alert(1)",
    "ftp://example.com",
    "http://localhost:3000",
    "http://127.0.0.1",
    "http://[::1]/",
    "http://169.254.169.254/latest/meta-data",
    "http://intranet",
    "http://printer.local",
    "http://api.internal/x",
    "https://user:pw@example.com",
    "https://example.com:8080",
  ]) {
    assert.throws(() => checkUrlSyntax(bad), UnsafeUrlError, bad);
  }
});

test("private IP ranges", () => {
  for (const ip of ["10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "127.0.0.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:10.0.0.1"]) {
    assert.equal(isPrivateIp(ip), true, ip);
  }
  for (const ip of ["8.8.8.8", "104.16.0.1", "172.32.0.1", "2606:4700::1111"]) {
    assert.equal(isPrivateIp(ip), false, ip);
  }
});
