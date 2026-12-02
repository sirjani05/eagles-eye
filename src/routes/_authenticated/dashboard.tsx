import { FormEvent, useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, LogOut, Pencil, Plus, Save, X } from "lucide-react";
import {
  COURSE_COLUMNS,
  PUBLIC_PROVIDER_COLUMNS,
} from "@/lib/catalog";
import type { CourseRow, ProviderRow } from "@/lib/database.types";
import { getSupabaseClient } from "@/lib/supabase";

type ProfileFields = Record<string, string>;
type CourseFields = Record<string, string>;

const EMPTY_PROFILE: ProfileFields = {
  name: "",
  description: "",
  location: "",
  website: "",
  contact_email: "",
  contact_phone: "",
};

const EMPTY_COURSE: CourseFields = {
  title: "",
  description: "",
  course_type: "",
  schedule: "",
  format: "online",
  location: "",
  duration_weeks: "",
  price: "",
  currency: "GBP",
};
const COURSE_FORMATS = ["online", "in-person", "hybrid"] as const;

type CleanProfile = {
  name: string;
  description: string;
  location: string;
  website: string;
  contact_email: string;
  contact_phone: string;
  currency: string;
};

function clean(o: Record<string, string>): CleanProfile {
  return {
    name: o["name"].trim(),
    description: o["description"].trim(),
    location: o["location"].trim(),
    website: o["website"].trim(),
    contact_email: o["contact_email"].trim(),
    contact_phone: o["contact_phone"].trim(),
    currency: o["currency"]?.trim() || "GBP",
  };
}

function ProfileForm({
  profile,
  phone,
  onSaved,
}: {
  profile: Pick<ProviderRow, "id" | "name" | "description" | "location" | "website" | "contact_email"> | null;
  phone: string;
  onSaved: (profile: ProviderRow) => void;
}) {
  const [fields, setFields] = useState<ProfileFields>({
    ...EMPTY_PROFILE,
    name: profile?.name ?? "",
    description: profile?.description ?? "",
    location: profile?.location ?? "",
    website: profile?.website ?? "",
    contact_email: profile?.contact_email ?? "",
    contact_phone: phone,
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setFields({
      ...EMPTY_PROFILE,
      name: profile?.name ?? "",
      description: profile?.description ?? "",
      location: profile?.location ?? "",
      website: profile?.website ?? "",
      contact_email: profile?.contact_email ?? "",
      contact_phone: phone,
    });
  }, [profile, phone]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const supabase = getSupabaseClient();
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw new Error(authError.message);
      if (!authData.user) throw new Error("Please sign in again to save your profile.");

      const { currency, ...providerProfile } = clean(fields);
      void currency;
      const { data, error: saveError } = await supabase
        .from("providers")
        .upsert(
          {
            ...providerProfile,
            description: providerProfile.description || null,
            location: providerProfile.location || null,
            website: providerProfile.website || null,
            contact_email: providerProfile.contact_email || null,
            contact_phone: providerProfile.contact_phone || null,
            owner_id: authData.user.id,
          },
          { onConflict: "owner_id" },
        )
        .select(PUBLIC_PROVIDER_COLUMNS)
        .single();

      if (saveError) throw new Error(saveError.message);
      if (!data) throw new Error("The provider profile was not returned after saving.");

      const savedProfile: ProviderRow = {
        ...data,
        contact_phone: providerProfile.contact_phone || null,
      };
      onSaved(savedProfile);
      setMessage("Profile saved");
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Unable to save provider profile.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={(event) => void save(event)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Provider name
          <input
            required
            placeholder="name"
            value={fields["name"]}
            onChange={(event) => setFields((f) => ({ ...f, name: event.currentTarget.value }))}
            className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 outline-none focus:border-primary"
          />
        </label>
        <label className="text-sm font-medium">
          Location
          <input
            placeholder="City, country"
            value={fields["location"]}
            onChange={(event) => setFields((f) => ({ ...f, location: event.currentTarget.value }))}
            className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 outline-none focus:border-primary"
          />
        </label>
      </div>
      <label className="block text-sm font-medium">
        Description
        <textarea
          rows={4}
          value={fields["description"]}
          onChange={(event) => setFields((f) => ({ ...f, description: event.currentTarget.value }))}
          className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 outline-none focus:border-primary"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Website
          <input
            type="url"
            value={fields["website"]}
            onChange={(event) => setFields((f) => ({ ...f, website: event.currentTarget.value }))}
            className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 outline-none focus:border-primary"
          />
        </label>
        <label className="text-sm font-medium">
          Contact email
          <input
            type="email"
            value={fields["contact_email"]}
            onChange={(event) => setFields((f) => ({ ...f, contact_email: event.currentTarget.value }))}
            className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 outline-none focus:border-primary"
          />
        </label>
      </div>
      <label className="block text-sm font-medium">
        Private contact phone
        <input
          type="tel"
          placeholder="contact phone"
          value={fields["contact_phone"]}
          onChange={(event) => setFields((f) => ({ ...f, contact_phone: event.currentTarget.value }))}
          className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 outline-none focus:border-primary"
        />
        <span className="mt-1 block text-xs font-normal text-muted-foreground">
          Only you can retrieve this number from your signed-in provider account.
        </span>
      </label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {message && <p role="status" className="text-sm font-medium text-primary">{message}</p>}
      <button
        type="submit"
        disabled={busy}
        className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-foreground disabled:opacity-60"
      >
        <Save className="size-4" aria-hidden="true" />
        {busy ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [{ title: "Provider dashboard — Eagle’s Eye" }],
  }),
  component: ProviderDashboard,
});

function ProviderDashboard() {
  const navigate = useNavigate();
  const [ownerId, setOwnerId] = useState("");
  const [profile, setProfile] = useState<ProviderRow | null>(null);
  const [phone, setPhone] = useState("");
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [courseFields, setCourseFields] = useState<CourseFields>(EMPTY_COURSE);
  const [editingCourseId, setEditingCourseId] = useState("");
  const [courseMessage, setCourseMessage] = useState("");
  const [courseError, setCourseError] = useState("");
  const [savingCourse, setSavingCourse] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const supabase = getSupabaseClient();
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError) throw new Error(authError.message);
        if (!authData.user) {
          await navigate({ to: "/auth" });
          return;
        }
        const userId = authData.user.id;
        const { data: provider, error: providerError } = await supabase
          .from("providers")
          .select(PUBLIC_PROVIDER_COLUMNS)
          .eq("owner_id", userId)
          .maybeSingle();
        if (providerError) throw new Error(providerError.message);

        const { data: providerPhone, error: phoneError } = await supabase.rpc("get_my_provider_phone");
        if (phoneError) throw new Error(phoneError.message);

        const listings = provider
          ? await supabase
              .from("courses")
              .select(COURSE_COLUMNS)
              .eq("provider_id", provider.id)
              .order("created_at", { ascending: false })
          : { data: [], error: null };
        if (listings.error) throw new Error(listings.error.message);

        if (!active) return;
        setOwnerId(userId);
        setProfile(provider ? { ...provider, contact_phone: providerPhone } : null);
        setPhone(providerPhone ?? "");
        setCourses(listings.data ?? []);
      } catch (cause: unknown) {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load provider account.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [navigate]);

  async function signOut() {
    const { error: signOutError } = await getSupabaseClient().auth.signOut();
    if (signOutError) {
      setError(signOutError.message);
      return;
    }
    await navigate({ to: "/auth" });
  }

  async function saveCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || !ownerId) return;
    setSavingCourse(true);
    setCourseMessage("");
    setCourseError("");
    try {
      const durationValue = courseFields["duration_weeks"].trim();
      const priceValue = courseFields["price"].trim();
      const duration = durationValue ? Number(durationValue) : null;
      const price = priceValue ? Number(priceValue) : null;
      if (duration !== null && (!Number.isInteger(duration) || duration < 1)) {
        throw new Error("Duration must be a positive number of weeks.");
      }
      if (price !== null && (!Number.isFinite(price) || price < 0)) {
        throw new Error("Fee must be a non-negative number.");
      }
      const courseFormat = COURSE_FORMATS.find((format) => format === courseFields["format"]);
      if (!courseFormat) {
        throw new Error("Choose a valid delivery format.");
      }

      const payload = {
        title: courseFields["title"].trim(),
        description: courseFields["description"].trim() || null,
        course_type: courseFields["course_type"].trim(),
        schedule: courseFields["schedule"].trim() || null,
        format: courseFormat,
        location: courseFields["location"].trim() || null,
        duration_weeks: duration,
        price,
        currency: courseFields["currency"].trim().toUpperCase() || "GBP",
        status: "pending_review" as const,
      };
      if (!payload.title || !payload.course_type) {
        throw new Error("Course title and type are required.");
      }

      const supabase = getSupabaseClient();
      const result = editingCourseId
        ? await supabase
            .from("courses")
            .update(payload)
            .eq("id", editingCourseId)
            .eq("provider_id", profile.id)
            .select(COURSE_COLUMNS)
            .single()
        : await supabase
            .from("courses")
            .insert({ ...payload, provider_id: profile.id })
            .select(COURSE_COLUMNS)
            .single();
      if (result.error) throw new Error(result.error.message);
      if (!result.data) throw new Error("The course was not returned after saving.");

      setCourses((current) => editingCourseId
        ? current.map((course) => course.id === result.data.id ? result.data : course)
        : [result.data, ...current]);
      setEditingCourseId("");
      setCourseFields(EMPTY_COURSE);
      setCourseMessage("Course saved and sent for review.");
    } catch (cause: unknown) {
      setCourseError(cause instanceof Error ? cause.message : "Unable to save course.");
    } finally {
      setSavingCourse(false);
    }
  }

  function editCourse(course: CourseRow) {
    setEditingCourseId(course.id);
    setCourseFields({
      title: course.title,
      description: course.description ?? "",
      course_type: course.course_type,
      schedule: course.schedule ?? "",
      format: course.format,
      location: course.location ?? "",
      duration_weeks: course.duration_weeks?.toString() ?? "",
      price: course.price?.toString() ?? "",
      currency: course.currency,
    });
    setCourseMessage("");
    setCourseError("");
  }

  if (loading) {
    return <p role="status" className="mx-auto max-w-7xl px-5 py-20 text-muted-foreground">Loading provider account…</p>;
  }

  if (error) {
    return <p role="alert" className="mx-auto max-w-7xl px-5 py-20 text-destructive">{error}</p>;
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary">Provider portal</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Your dashboard</h1>
          <p className="mt-2 text-muted-foreground">Manage your profile and structured course listings.</p>
        </div>
        <button type="button" onClick={() => void signOut()} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold hover:border-primary">
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </button>
      </div>

      <section className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <div className="mb-5">
          <h2 className="text-xl font-semibold">Provider profile</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your public profile does not include your private contact phone.
          </p>
        </div>
        <ProfileForm
          profile={profile}
          phone={phone}
          onSaved={(savedProfile) => {
            setProfile(savedProfile);
            setPhone(savedProfile.contact_phone ?? "");
          }}
        />
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Your courses</h2>
              <p className="mt-1 text-sm text-muted-foreground">Listings are reviewed before they appear publicly.</p>
            </div>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">{courses.length} total</span>
          </div>
          <div className="mt-5 space-y-3">
            {courses.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Your course list is empty. Add your first listing to get started.
              </p>
            ) : courses.map((course) => (
              <article key={course.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4">
                <div>
                  <h3 className="font-semibold">{course.title}</h3>
                  <p className="mt-1 text-xs capitalize text-muted-foreground">
                    {course.course_type} · {course.format} · {course.status.replaceAll("_", " ")}
                  </p>
                </div>
                <button type="button" onClick={() => editCourse(course)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:border-primary">
                  <Pencil className="size-3.5" aria-hidden="true" />
                  Edit
                </button>
              </article>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
          <div className="mb-5">
            <h2 className="text-xl font-semibold">{editingCourseId ? "Edit course" : "Add a course"}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Share details learners can use to compare options.</p>
          </div>
          {!profile ? (
            <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
              Save your provider profile before adding a course.
            </p>
          ) : (
            <form className="space-y-3" onSubmit={(event) => void saveCourse(event)}>
              <Field label="Course title" name="title" value={courseFields["title"]} onChange={(name, value) => setCourseFields((f) => ({ ...f, [name]: value }))} required />
              <Field label="Course type" name="course_type" value={courseFields["course_type"]} onChange={(name, value) => setCourseFields((f) => ({ ...f, [name]: value }))} placeholder="e.g. Coding bootcamp" required />
              <label className="block text-sm font-medium">
                Description
                <textarea rows={3} value={courseFields["description"]} onChange={(event) => setCourseFields((f) => ({ ...f, description: event.currentTarget.value }))} className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
              </label>
              <label className="block text-sm font-medium">
                Delivery format
                <select value={courseFields["format"]} onChange={(event) => setCourseFields((f) => ({ ...f, format: event.currentTarget.value }))} className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 outline-none focus:border-primary">
                  <option value="online">Online</option>
                  <option value="in-person">In-person</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Schedule" name="schedule" value={courseFields["schedule"]} onChange={(name, value) => setCourseFields((f) => ({ ...f, [name]: value }))} placeholder="Weekends" />
                <Field label="Location" name="location" value={courseFields["location"]} onChange={(name, value) => setCourseFields((f) => ({ ...f, [name]: value }))} placeholder="City or online" />
                <Field label="Duration (weeks)" name="duration_weeks" value={courseFields["duration_weeks"]} onChange={(name, value) => setCourseFields((f) => ({ ...f, [name]: value }))} type="number" />
                <Field label="Fee" name="price" value={courseFields["price"]} onChange={(name, value) => setCourseFields((f) => ({ ...f, [name]: value }))} type="number" />
              </div>
              {courseError && <p role="alert" className="text-sm text-destructive">{courseError}</p>}
              {courseMessage && <p role="status" className="inline-flex items-center gap-1 text-sm font-medium text-primary"><Check className="size-4" />{courseMessage}</p>}
              <div className="flex flex-wrap gap-2 pt-2">
                <button type="submit" disabled={savingCourse} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 font-semibold text-primary-foreground disabled:opacity-60">
                  {editingCourseId ? <Save className="size-4" /> : <Plus className="size-4" />}
                  {savingCourse ? "Saving…" : editingCourseId ? "Save course" : "Add course"}
                </button>
                {editingCourseId && (
                  <button type="button" onClick={() => { setEditingCourseId(""); setCourseFields(EMPTY_COURSE); }} className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-4 font-semibold">
                    <X className="size-4" />Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (name: string, value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        min={type === "number" ? 0 : undefined}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(name, event.currentTarget.value)}
        className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 outline-none focus:border-primary"
      />
    </label>
  );
}
