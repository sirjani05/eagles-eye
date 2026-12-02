import asyncio
import os
import secrets
from urllib.parse import urlparse

from playwright.async_api import Response, async_playwright, expect


BASE_URL = os.environ.get("BASE_URL", "http://localhost:8080").rstrip("/")


def is_provider_response(response: Response) -> bool:
    return urlparse(response.url).path.rstrip("/") == "/rest/v1/providers"


async def main() -> None:
    email = os.environ.get("E2E_EMAIL")
    password = os.environ.get("E2E_PASSWORD")
    if not email or not password:
        raise RuntimeError("Set E2E_EMAIL and E2E_PASSWORD to run this privacy test.")

    phone_number = f"+1999{secrets.randbelow(10**10):010d}"

    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        try:
            authenticated_context = await browser.new_context()
            page = await authenticated_context.new_page()
            authenticated_provider_responses = []
            page.on(
                "response",
                lambda response: authenticated_provider_responses.append(response)
                if is_provider_response(response)
                else None,
            )

            await page.goto(f"{BASE_URL}/auth")
            await page.get_by_label("Email").fill(email)
            await page.get_by_label("Password").fill(password)
            await page.get_by_role("button", name="Sign in").click()
            await page.wait_for_url("**/dashboard")

            name_input = page.get_by_placeholder("name")
            if not (await name_input.input_value()).strip():
                await name_input.fill("E2E Provider")
            await page.get_by_placeholder("contact phone").fill(phone_number)
            await page.get_by_role("button", name="Save profile").click()
            await expect(page.get_by_text("Profile saved", exact=True)).to_be_visible()

            await page.reload()
            await expect(page.get_by_placeholder("contact phone")).to_have_value(phone_number)

            provider_id = None
            provider_name = None
            for response in reversed(authenticated_provider_responses):
                if response.request.method != "GET" or response.status >= 400:
                    continue
                payload = await response.json()
                records = payload if isinstance(payload, list) else [payload]
                for record in records:
                    if isinstance(record, dict) and record.get("id") and record.get("name"):
                        provider_id = record["id"]
                        provider_name = record["name"]
                        break
                if provider_id:
                    break

            assert provider_id and provider_name, "Could not read the provider id from a /rest/v1/providers response."

            public_context = await browser.new_context()
            try:
                public_page = await public_context.new_page()
                public_provider_responses = []
                public_page.on(
                    "response",
                    lambda response: public_provider_responses.append(response)
                    if is_provider_response(response)
                    else None,
                )
                await public_page.goto(f"{BASE_URL}/providers/{provider_id}")
                await expect(
                    public_page.get_by_role("heading", name=provider_name, exact=True)
                ).to_be_visible()
                await expect(
                    public_page.get_by_text(phone_number, exact=True)
                ).to_have_count(0)

                assert public_provider_responses, "The public profile made no providers REST request."
                phone_bytes = phone_number.encode("utf-8")
                for response in public_provider_responses:
                    assert phone_bytes not in await response.body(), (
                        "A signed-out /rest/v1/providers response contained the private phone number."
                    )
            finally:
                await public_context.close()
                await authenticated_context.close()
        finally:
            await browser.close()


if __name__ == "__main__":
    asyncio.run(main())
