/**
 * An OAuth install must be completed by the user who started it. Without this
 * check, a link started by one user can be completed by another user who has
 * rights on the same workspace, which links an account the initiator chose to
 * a workspace the completing user controls.
 */
export const assertOAuthInitiator = ({
  initiatorId,
  sessionUserId,
}: {
  initiatorId: string | null | undefined;
  sessionUserId: string;
}) => {
  if (!initiatorId || initiatorId !== sessionUserId) {
    throw new Error("oauth_initiator_mismatch");
  }
};
