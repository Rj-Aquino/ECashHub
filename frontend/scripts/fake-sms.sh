#!/usr/bin/env bash
# ----------------------------------------------------------------------
# fake-sms.sh – broadcast a realistic SMS intent for ECashHub scanner
# ----------------------------------------------------------------------
# Usage:
#   ./scripts/fake-sms.sh <package-name> "<sms_body>"
# Example:
#   ./scripts/fake-sms.sh com.ecashhub "GCash Cash‑In Success! Reference No. TXN-12345678ABC Amount: ₱5,200.00 Date: May 28, 2026"
# ----------------------------------------------------------------------

# 1️⃣ Get args (defaults are fine for most local testing)
PACKAGE=${1:-com.ecashhub}
BODY=${2:-"GCash Cash‑In Success! Reference No. TXN-12345678ABC Amount: ₱5,200.00 Date: May 28, 2026"}

# 2️⃣ Build a dummy PDU (raw SMS bytes) – encode the text as UTF‑8 then base64.
# Android expects the "pdus" extra; without it the SMS receiver ignores the broadcast.
PDU=$(printf "%s" "$BODY" | base64)

# 3️⃣ Broadcast the intent with required extras.
adb shell am broadcast \
    -a android.provider.Telephony.SMS_RECEIVED \
    -n "${PACKAGE}/.MainActivity" \
    --es "pdus" "$PDU" \
    --es "format" "3gpp" \
    --es "sms_body" "$BODY"

# 4️⃣ The app should now log the received SMS and process it.