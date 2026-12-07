"""M-Pesa Daraja API client (sandbox).

Reads credentials from Django settings / environment variables.
Sign up for a free sandbox account at https://developer.safaricom.co.ke
to obtain your consumer key, consumer secret, passkey and short code.
"""

from __future__ import annotations

import base64
import os
from datetime import datetime
from typing import Any, Dict

import requests
from django.conf import settings


class MpesaError(Exception):
    """Raised when the M-Pesa Daraja API returns an error."""


class MpesaClient:
    """Thin wrapper around the M-Pesa Daraja Lipa Na M-Pesa Online (STK Push) API."""

    def __init__(self) -> None:
        self.consumer_key = getattr(settings, "MPESA_CONSUMER_KEY", "") or os.environ.get(
            "MPESA_CONSUMER_KEY", ""
        )
        self.consumer_secret = getattr(settings, "MPESA_CONSUMER_SECRET", "") or os.environ.get(
            "MPESA_CONSUMER_SECRET", ""
        )
        self.passkey = getattr(settings, "MPESA_PASSKEY", "") or os.environ.get(
            "MPESA_PASSKEY", ""
        )
        self.shortcode = getattr(settings, "MPESA_SHORTCODE", "") or os.environ.get(
            "MPESA_SHORTCODE", ""
        )
        self.base_url = (
            getattr(settings, "MPESA_BASE_URL", "")
            or os.environ.get("MPESA_BASE_URL")
            or "https://sandbox.safaricom.co.ke"
        )
        self.callback_url = (
            getattr(settings, "MPESA_CALLBACK_URL", "")
            or os.environ.get("MPESA_CALLBACK_URL")
            or ""
        )

    # ------------------------------------------------------------------ auth
    def _auth(self) -> str:
        """Obtain an OAuth access token from Daraja."""
        url = f"{self.base_url}/oauth/v1/generate?grant_type=client_credentials"
        try:
            resp = requests.get(
                url,
                auth=(self.consumer_key, self.consumer_secret),
                timeout=30,
            )
        except requests.RequestException as exc:
            raise MpesaError(f"Failed to reach M-Pesa OAuth endpoint: {exc}") from exc

        if resp.status_code != 200:
            raise MpesaError(
                f"M-Pesa OAuth failed ({resp.status_code}): {resp.text}"
            )
        data = resp.json()
        token = data.get("access_token")
        if not token:
            raise MpesaError(f"M-Pesa OAuth returned no token: {data}")
        return token

    # ------------------------------------------------------------------ stk push
    def stk_push(
        self,
        phone: str,
        amount: int | float,
        account_reference: str = "NYUNDO",
        transaction_desc: str = "Hardware purchase",
        callback_url: str | None = None,
    ) -> Dict[str, Any]:
        """Initiate an STK Push so the customer is prompted on their phone.

        Args:
            phone: Customer phone number in 254XXXXXXXXX format.
            amount: Amount to charge (KES).
            account_reference: Account reference shown to the customer.
            transaction_desc: Description of the transaction.
            callback_url: Override the default callback URL.

        Returns:
            The raw JSON response from Daraja (contains CheckoutRequestID).
        """
        token = self._auth()

        phone = self._normalize_phone(phone)
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        password = base64.b64encode(
            f"{self.shortcode}{self.passkey}{timestamp}".encode()
        ).decode()

        payload = {
            "BusinessShortCode": self.shortcode,
            "Password": password,
            "Timestamp": timestamp,
            "TransactionType": "CustomerPayBillOnline",
            "Amount": int(amount),
            "PartyA": phone,
            "PartyB": self.shortcode,
            "PhoneNumber": phone,
            "CallBackURL": callback_url or self.callback_url,
            "AccountReference": account_reference,
            "TransactionDesc": transaction_desc,
        }

        url = f"{self.base_url}/mpesa/stkpush/v1/processrequest"
        headers = {"Authorization": f"Bearer {token}"}
        try:
            resp = requests.post(url, json=payload, headers=headers, timeout=30)
        except requests.RequestException as exc:
            raise MpesaError(f"Failed to reach M-Pesa STK push endpoint: {exc}") from exc

        if resp.status_code not in (200, 201):
            raise MpesaError(
                f"M-Pesa STK push failed ({resp.status_code}): {resp.text}"
            )
        return resp.json()

    @staticmethod
    def _normalize_phone(phone: str) -> str:
        """Normalise a Kenyan phone number to 254XXXXXXXXX."""
        p = "".join(ch for ch in phone if ch.isdigit())
        if p.startswith("0"):
            p = "254" + p[1:]
        elif p.startswith("+254"):
            p = "254" + p[4:]
        elif p.startswith("254"):
            pass
        else:
            raise MpesaError(f"Unsupported phone number format: {phone}")
        return p
