/**
 * The PayPal OAuth state is issued to the partner user who starts the link
 * flow. The callback may complete the flow only for that same signed-in user.
 * Otherwise a link that carries another user's valid code and state could
 * replace this partner's payout account.
 */
export const assertPaypalOAuthContextMatchesSession = ({
  contextId,
  sessionUserId,
}: {
  contextId: string;
  sessionUserId: string;
}) => {
  if (!contextId || contextId !== sessionUserId) {
    throw new Error("paypal_state_mismatch");
  }
};
