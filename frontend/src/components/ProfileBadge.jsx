import { useEffect, useRef, useState } from "react";
import { saveProfile } from "../api";
import { initials } from "../utils/names";

/**
 * Your profile menu in the top bar.
 * - Main menu: Account details, Your data, Delete all my data..., Sign out.
 * - Account details: Shows Full name (with Edit mode) and Email + Back to profile menu.
 */
function ProfileBadge({
  fullName,
  email,
  onSaved,
  onOpenYourData,
  onDeleteData,
  onSignOut,
  signOutPending,
}) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState("menu"); // "menu" | "details"
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);
  const wrapperRef = useRef(null);
  const nameInputRef = useRef(null);

  useEffect(() => {
    if (editingName) nameInputRef.current?.focus();
  }, [editingName]);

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

  function openMenu() {
    setView("menu");
    setEditingName(false);
    setError(null);
    setStatus(null);
    setOpen(true);
  }

  function openDetails() {
    setView("details");
    setEditingName(false);
    setNameDraft(fullName || "");
    setError(null);
    setStatus(null);
  }

  async function saveName(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setStatus(null);
    try {
      const saved = await saveProfile(nameDraft);
      onSaved(saved.fullName);
      setEditingName(false);
      setStatus("Name updated.");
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
        onClick={() => (open ? setOpen(false) : openMenu())}
        aria-expanded={open}
        aria-label={label}
      >
        <span className="profile__avatar" aria-hidden="true">{initials(fullName) || "+"}</span>
        <span className="profile__name">{fullName || "Add your name"}</span>
      </button>

      {open && (
        <div className="profile__panel" role="dialog" aria-label="Your profile">
          {view === "menu" && (
            <>
              <div className="profile__summary">
                <strong className="profile__summary-name">{fullName || "Your profile"}</strong>
                {email && <span className="profile__summary-meta">{email}</span>}
              </div>
              <div className="profile__menu">
                <button type="button" className="profile__menu-item" onClick={openDetails}>
                  Account details
                </button>
                {onOpenYourData && (
                  <button
                    type="button"
                    className="profile__menu-item"
                    onClick={() => {
                      setOpen(false);
                      onOpenYourData();
                    }}
                  >
                    Your data
                  </button>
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
                {onSignOut && (
                  <button
                    type="button"
                    className="profile__menu-item profile__menu-item--signout"
                    disabled={signOutPending}
                    onClick={() => {
                      setOpen(false);
                      onSignOut();
                    }}
                  >
                    {signOutPending ? "Signing out..." : "Sign out"}
                  </button>
                )}
              </div>
            </>
          )}

          {view === "details" && (
            <div className="profile__subview">
              <h3 className="profile__subview-title">Account details</h3>
              {status && <p className="profile__status" role="status">{status}</p>}
              {error && <p className="field__error" role="alert">{error}</p>}

              <div className="profile__row">
                <div className="profile__row-header">
                  <span className="profile__row-label">Full name</span>
                  {!editingName && (
                    <button
                      type="button"
                      className="profile__edit-btn"
                      onClick={() => {
                        setNameDraft(fullName || "");
                        setError(null);
                        setStatus(null);
                        setEditingName(true);
                      }}
                    >
                      Edit
                    </button>
                  )}
                </div>
                {editingName ? (
                  <form onSubmit={saveName} className="profile__edit-form">
                    <input
                      ref={nameInputRef}
                      type="text"
                      value={nameDraft}
                      maxLength={80}
                      autoComplete="name"
                      aria-label="Full name"
                      onChange={(e) => setNameDraft(e.target.value)}
                    />
                    <div className="profile__actions">
                      <button type="submit" className="btn btn--primary" disabled={saving}>
                        {saving ? "Saving..." : "Save"}
                      </button>
                      <button type="button" className="btn btn--secondary" onClick={() => setEditingName(false)}>
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="profile__row-value">{fullName || "Not set"}</p>
                )}
              </div>

              <div className="profile__row">
                <div className="profile__row-header">
                  <span className="profile__row-label">Email</span>
                </div>
                <p className="profile__row-value">{email || "Not set"}</p>
              </div>

              <button type="button" className="profile__back-btn" onClick={openMenu}>
                Back to profile menu
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ProfileBadge;
