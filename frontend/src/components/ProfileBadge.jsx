import { useEffect, useRef, useState } from "react";
import { saveProfile, updateAccountEmail } from "../api";
import { initials } from "../utils/names";

/**
 * The person's name in the top bar. It shows their initials and full
 * name. Pressing it opens a small form to add or change the name or
 * change the sign-in email (with a password check & re-verification).
 */
function ProfileBadge({ fullName, email, onSaved, onEmailUpdated, onDeleteData }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [editingEmail, setEditingEmail] = useState(false);
  const [emailDraft, setEmailDraft] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [emailStatus, setEmailStatus] = useState("");
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Escape closes the form and clicking elsewhere does too.
  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    function onClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  function openForm() {
    setDraft(fullName || "");
    setEmailDraft(email || "");
    setCurrentPassword("");
    setEditingEmail(false);
    setEmailStatus("");
    setError(null);
    setOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const saved = await saveProfile(draft);
      onSaved(saved.fullName);
      setOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleEmailSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setEmailStatus("");
    try {
      const updated = await updateAccountEmail(emailDraft, currentPassword);
      onEmailUpdated?.(updated);
      setCurrentPassword("");
      setEditingEmail(false);
      setEmailStatus("Email updated. Please check your inbox to verify the new address.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const label = fullName ? `Your profile: ${fullName}` : "Add your name";

  return (
    <div className="profile" ref={wrapperRef}>
      <button
        type="button"
        className="profile__button"
        onClick={() => (open ? setOpen(false) : openForm())}
        aria-expanded={open}
        aria-label={label}
      >
        <span className="profile__avatar" aria-hidden="true">{initials(fullName) || "+"}</span>
        <span className="profile__name">{fullName || "Add your name"}</span>
      </button>

      {open && (
        <div className="profile__panel">
          <form onSubmit={handleSubmit}>
            <label className="field">
              <span className="field__label">Full name</span>
              <input
                ref={inputRef}
                type="text"
                value={draft}
                maxLength={80}
                autoComplete="name"
                placeholder="e.g. Ada Lovelace"
                onChange={(e) => setDraft(e.target.value)}
                aria-invalid={Boolean(error)}
              />
              {error && <span className="field__error" role="alert">{error}</span>}
            </label>
            <div className="profile__actions">
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? "Saving..." : "Save name"}
              </button>
              <button type="button" className="btn btn--secondary" onClick={() => setOpen(false)}>
                Cancel
              </button>
            </div>
          </form>

          {email && (
            <div className="profile__email-section">
              <div className="profile__row-header">
                <span className="field__label">Email: {email}</span>
                {!editingEmail && (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      setEmailDraft(email);
                      setCurrentPassword("");
                      setError(null);
                      setEmailStatus("");
                      setEditingEmail(true);
                    }}
                  >
                    Change email
                  </button>
                )}
              </div>
              {emailStatus && <p role="status">{emailStatus}</p>}
              {editingEmail && (
                <form onSubmit={handleEmailSubmit}>
                  <label className="field">
                    <span className="field__label">New email</span>
                    <input
                      type="email"
                      value={emailDraft}
                      maxLength={254}
                      autoComplete="email"
                      required
                      onChange={(e) => setEmailDraft(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">Current password</span>
                    <input
                      type="password"
                      value={currentPassword}
                      maxLength={72}
                      autoComplete="current-password"
                      required
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                  </label>
                  <div className="profile__actions">
                    <button type="submit" className="btn btn--primary" disabled={saving}>
                      {saving ? "Updating..." : "Update email"}
                    </button>
                    <button type="button" className="btn btn--secondary" onClick={() => setEditingEmail(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {onDeleteData && (
            <button
              type="button"
              className="profile__danger"
              onClick={() => {
                setOpen(false);
                onDeleteData();
              }}
            >
              Delete all my data...
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default ProfileBadge;
