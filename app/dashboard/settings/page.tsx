
"use client";

import Link from "next/link";

import { useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";

import {
  Cog6ToothIcon,
  BuildingOffice2Icon,
  BellIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  CurrencyDollarIcon,
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  LockClosedIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  InformationCircleIcon,
  PhotoIcon,
  ClockIcon,
  UserGroupIcon,
  ServerIcon,
} from "@heroicons/react/24/outline";

type SettingsSection =
  | "general"
  | "business"
  | "notifications"
  | "security"
  | "regional"
  | "system";

const NAVIGATION: {
  id: SettingsSection;
  label: string;
  description: string;
  icon: React.ElementType;
}[] = [
  {
    id: "general",
    label: "General",
    description: "Platform preferences",
    icon: Cog6ToothIcon,
  },
  {
    id: "business",
    label: "Business information",
    description: "Company details",
    icon: BuildingOffice2Icon,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Email and system alerts",
    icon: BellIcon,
  },
  {
    id: "security",
    label: "Security",
    description: "Access and authentication",
    icon: ShieldCheckIcon,
  },
  {
    id: "regional",
    label: "Regional settings",
    description: "Language and currency",
    icon: GlobeAltIcon,
  },
  {
    id: "system",
    label: "System",
    description: "Platform information",
    icon: ServerIcon,
  },
];

function Toggle({
  checked,
  onChange,
  disabled = false,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="inline-flex w-[145px] shrink-0 items-center justify-end gap-3">
      <span
        className={`w-[58px] text-right text-xs font-semibold ${
          checked ? "text-emerald-600" : "text-slate-400"
        }`}
      >
        {checked ? "Enabled" : "Disabled"}
      </span>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-14 shrink-0 rounded-full transition-colors duration-200 ${
          checked ? "bg-indigo-600" : "bg-slate-300"
        } disabled:cursor-not-allowed disabled:opacity-50`}
      >
        <span
          className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? "translate-x-7" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 items-center gap-4 border-b border-slate-100 py-6 last:border-0 sm:grid-cols-[minmax(0,1fr)_180px] sm:gap-6">

      {/* Left side */}
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-800">
          {title}
        </p>

        <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>

      {/* Right side */}
      <div className="flex w-full items-center justify-start sm:justify-end">
        {children}
      </div>

    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-600">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string }[];
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-600">
        {label}
      </label>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-slate-100 pb-5">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

export default function SettingsPage() {
  const [activeSection, setActiveSection] =
    useState<SettingsSection>("general");

  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  // General settings
  const [platformName, setPlatformName] = useState("Krownbraids");
  const [platformDescription, setPlatformDescription] = useState(
    "Beauty, salon and supplier management platform."
  );
  const [supportEmail, setSupportEmail] = useState("support@krownbraids.com");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [allowRegistration, setAllowRegistration] = useState(true);

  // Business settings
  const [businessName, setBusinessName] = useState("Krownbraids");
  const [businessEmail, setBusinessEmail] = useState("info@krownbraids.com");
  const [businessPhone, setBusinessPhone] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessWebsite, setBusinessWebsite] = useState("");

  // Notification settings
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [newRegistrationAlerts, setNewRegistrationAlerts] = useState(true);
  const [newOrderAlerts, setNewOrderAlerts] = useState(true);
  const [bookingAlerts, setBookingAlerts] = useState(true);
  const [paymentAlerts, setPaymentAlerts] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [weeklyReports, setWeeklyReports] = useState(false);

  // Security settings
  const [twoFactor, setTwoFactor] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState("30");
  const [loginNotifications, setLoginNotifications] = useState(true);
  const [passwordExpiry, setPasswordExpiry] = useState("90");

  // Regional settings
  const [language, setLanguage] = useState("en");
  const [currency, setCurrency] = useState("GHS");
  const [timezone, setTimezone] = useState("Africa/Accra");
  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);

    // Frontend preview only. Replace with authenticated API request.
    await new Promise((resolve) => setTimeout(resolve, 600));

    setSaving(false);
    setSaved(true);

    window.setTimeout(() => setSaved(false), 3500);
  };

  const activeNavigation = NAVIGATION.find(
    (item) => item.id === activeSection
  );

  return (
    <DashboardLayout>
      <div className="min-h-full w-full bg-slate-50">
       <div className="mx-auto w-full space-y-6">

          {/* Header */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-indigo-600">
                <span>Administration</span>
                <span className="text-slate-300">/</span>
                <span>Platform settings</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Platform Settings
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Configure platform preferences, business details and security.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CheckCircleIcon className="h-4 w-4" />
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>

          {/* Demo notification */}
          <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
            <InformationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
            <div>
              <p className="text-sm font-semibold text-blue-900">
                Settings preview
              </p>
              <p className="mt-1 text-sm text-blue-800">
                These settings currently exist in frontend state only. They
                are not persisted to the backend or applied to the live platform.
              </p>
            </div>
          </div>

          {saved && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              <CheckCircleIcon className="h-5 w-5" />
              Preview state updated. Backend persistence is not connected.
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">

            {/* Navigation */}
            <aside className="h-fit rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="px-3 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Settings menu
                </p>
              </div>

              <nav className="space-y-1">
                {NAVIGATION.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSection(item.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition ${
                        active
                          ? "bg-indigo-50 text-indigo-700"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 shrink-0 ${
                          active ? "text-indigo-600" : "text-slate-400"
                        }`}
                      />

                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">
                          {item.label}
                        </span>
                        <span
                          className={`mt-0.5 block text-xs ${
                            active ? "text-indigo-500" : "text-slate-400"
                          }`}
                        >
                          {item.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </nav>

              <div className="mt-5 rounded-lg bg-slate-50 p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheckIcon className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-semibold text-slate-700">
                    Platform administration
                  </span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Only authorised administrators should configure platform-wide
                  settings.
                </p>
              </div>
            </aside>

            {/* Main settings panel */}
            <main className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm">

              <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
                {activeNavigation && (
                  <>
                    <div className="rounded-lg bg-indigo-50 p-2.5">
                      <activeNavigation.icon className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-slate-900">
                        {activeNavigation.label}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {activeNavigation.description}
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="space-y-7 p-5 sm:p-7">

                {/* GENERAL */}
                {activeSection === "general" && (
                  <>
                    <section>
                      <SectionHeading
                        title="Platform identity"
                        description="Configure how the platform is identified across the application."
                      />

                      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <Field
                          label="Platform name"
                          value={platformName}
                          onChange={setPlatformName}
                          placeholder="Krownbraids"
                        />

                        <Field
                          label="Support email"
                          value={supportEmail}
                          onChange={setSupportEmail}
                          type="email"
                          placeholder="support@example.com"
                        />

                        <div className="sm:col-span-2">
                          <label className="mb-1.5 block text-xs font-medium text-slate-600">
                            Platform description
                          </label>
                          <textarea
                            value={platformDescription}
                            onChange={(event) =>
                              setPlatformDescription(event.target.value)
                            }
                            rows={3}
                            className="w-full resize-none rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                          />
                        </div>
                      </div>
                    </section>

                    <section>
                      <SectionHeading
                        title="Platform availability"
                        description="Control registration availability and maintenance mode."
                      />

                      <div className="mt-2">
                        <SettingRow
                          title="Allow new registrations"
                          description="Allow new customers, salons and suppliers to register."
                        >
                          <Toggle
                            checked={allowRegistration}
                            onChange={setAllowRegistration}
                          />
                        </SettingRow>

                        <SettingRow
                          title="Maintenance mode"
                          description="Indicate that the platform is undergoing maintenance. This preview does not block access."
                        >
                          <Toggle
                            checked={maintenanceMode}
                            onChange={setMaintenanceMode}
                          />
                        </SettingRow>
                      </div>
                    </section>
                  </>
                )}

                {/* BUSINESS */}
                {activeSection === "business" && (
                  <>
                    <section>
                      <SectionHeading
                        title="Business profile"
                        description="Manage the official contact information for the platform."
                      />

                      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <Field
                          label="Business name"
                          value={businessName}
                          onChange={setBusinessName}
                        />

                        <Field
                          label="Business email"
                          value={businessEmail}
                          onChange={setBusinessEmail}
                          type="email"
                        />

                        <Field
                          label="Business phone"
                          value={businessPhone}
                          onChange={setBusinessPhone}
                          placeholder="+233..."
                        />

                        <Field
                          label="Website"
                          value={businessWebsite}
                          onChange={setBusinessWebsite}
                          placeholder="https://example.com"
                        />

                        <div className="sm:col-span-2">
                          <label className="mb-1.5 block text-xs font-medium text-slate-600">
                            Business address
                          </label>
                          <textarea
                            value={businessAddress}
                            onChange={(event) =>
                              setBusinessAddress(event.target.value)
                            }
                            rows={3}
                            placeholder="Enter business address"
                            className="w-full resize-none rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                          />
                        </div>
                      </div>
                    </section>

                    <section>
                      <SectionHeading
                        title="Branding"
                        description="Brand identity and visual assets can be managed here."
                      />

                      <div className="mt-5 flex flex-col items-center justify-between gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 sm:flex-row">
                        <div className="flex items-center gap-4">
                          <div className="rounded-xl bg-indigo-100 p-4">
                            <PhotoIcon className="h-7 w-7 text-indigo-600" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              Platform logo
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              Logo upload integration is not connected yet.
                            </p>
                          </div>
                        </div>
                        <span className="rounded-lg bg-slate-200 px-3 py-2 text-xs font-medium text-slate-600">
                          Coming soon
                        </span>
                      </div>
                    </section>
                  </>
                )}

                {/* NOTIFICATIONS */}
                {activeSection === "notifications" && (
                  <>
                    <section>
                      <SectionHeading
                        title="Notification channels"
                        description="Configure how platform administrators receive alerts."
                      />

                      <div className="mt-2">
                        <SettingRow
                          title="Email notifications"
                          description="Enable or disable platform email notifications."
                        >
                          <Toggle
                            checked={emailNotifications}
                            onChange={setEmailNotifications}
                          />
                        </SettingRow>

                        <SettingRow
                          title="New registration alerts"
                          description="Receive notifications when customers, salons or suppliers register."
                        >
                          <Toggle
                            checked={newRegistrationAlerts}
                            onChange={setNewRegistrationAlerts}
                            disabled={!emailNotifications}
                          />
                        </SettingRow>

                        <SettingRow
                          title="New order alerts"
                          description="Receive notifications when a supplier order is created."
                        >
                          <Toggle
                            checked={newOrderAlerts}
                            onChange={setNewOrderAlerts}
                            disabled={!emailNotifications}
                          />
                        </SettingRow>

                        <SettingRow
                          title="Booking alerts"
                          description="Receive notifications about new bookings and appointment activity."
                        >
                          <Toggle
                            checked={bookingAlerts}
                            onChange={setBookingAlerts}
                            disabled={!emailNotifications}
                          />
                        </SettingRow>

                        <SettingRow
                          title="Payment alerts"
                          description="Receive notifications about payment success, failure and refunds."
                        >
                          <Toggle
                            checked={paymentAlerts}
                            onChange={setPaymentAlerts}
                            disabled={!emailNotifications}
                          />
                        </SettingRow>

                        <SettingRow
                          title="Security alerts"
                          description="Receive alerts about important account and security events."
                        >
                          <Toggle
                            checked={securityAlerts}
                            onChange={setSecurityAlerts}
                            disabled={!emailNotifications}
                          />
                        </SettingRow>

                        <SettingRow
                          title="Weekly reports"
                          description="Receive a weekly platform activity summary."
                        >
                          <Toggle
                            checked={weeklyReports}
                            onChange={setWeeklyReports}
                            disabled={!emailNotifications}
                          />
                        </SettingRow>
                      </div>
                    </section>
                  </>
                )}

                {/* SECURITY */}
                {activeSection === "security" && (
                  <>
                    <section>
                      <SectionHeading
                        title="Authentication"
                        description="Configure account security preferences."
                      />

                      <div className="mt-2">
                        <SettingRow
                          title="Two-factor authentication"
                          description="Require an additional verification step for administrator accounts. Enabling this toggle does not activate 2FA on the backend."
                        >
                          <Toggle
                            checked={twoFactor}
                            onChange={setTwoFactor}
                          />
                        </SettingRow>

                        <SettingRow
                          title="Login notifications"
                          description="Notify administrators when a new login is detected."
                        >
                          <Toggle
                            checked={loginNotifications}
                            onChange={setLoginNotifications}
                          />
                        </SettingRow>
                      </div>
                    </section>

                    <section>
                      <SectionHeading
                        title="Session management"
                        description="Configure session preferences for administrative accounts."
                      />

                      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <SelectField
                          label="Session timeout"
                          value={sessionTimeout}
                          onChange={setSessionTimeout}
                          options={[
                            { label: "15 minutes", value: "15" },
                            { label: "30 minutes", value: "30" },
                            { label: "60 minutes", value: "60" },
                            { label: "2 hours", value: "120" },
                            { label: "4 hours", value: "240" },
                          ]}
                        />

                        <SelectField
                          label="Password expiry"
                          value={passwordExpiry}
                          onChange={setPasswordExpiry}
                          options={[
                            { label: "30 days", value: "30" },
                            { label: "60 days", value: "60" },
                            { label: "90 days", value: "90" },
                            { label: "180 days", value: "180" },
                            { label: "Never", value: "0" },
                          ]}
                        />
                      </div>
                    </section>

                    <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                      <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                      <div>
                        <p className="text-sm font-semibold text-amber-900">
                          Backend security configuration required
                        </p>
                        <p className="mt-1 text-xs leading-5 text-amber-800">
                          Session expiry, password policies and two-factor
                          authentication must also be enforced by the backend.
                          Frontend settings alone cannot provide security.
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {/* REGIONAL */}
                {activeSection === "regional" && (
                  <>
                    <section>
                      <SectionHeading
                        title="Regional preferences"
                        description="Set the default language, currency and timezone."
                      />

                      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <SelectField
                          label="Language"
                          value={language}
                          onChange={setLanguage}
                          options={[
                            { label: "English", value: "en" },
                          ]}
                        />

                        <SelectField
                          label="Default currency"
                          value={currency}
                          onChange={setCurrency}
                          options={[
                            { label: "Ghana Cedi (GHS)", value: "GHS" },
                            { label: "US Dollar (USD)", value: "USD" },
                            { label: "British Pound (GBP)", value: "GBP" },
                            { label: "Euro (EUR)", value: "EUR" },
                            { label: "Nigerian Naira (NGN)", value: "NGN" },
                          ]}
                        />

                        <SelectField
                          label="Timezone"
                          value={timezone}
                          onChange={setTimezone}
                          options={[
                            { label: "Accra (GMT)", value: "Africa/Accra" },
                            { label: "London", value: "Europe/London" },
                            { label: "Lagos", value: "Africa/Lagos" },
                            { label: "Johannesburg", value: "Africa/Johannesburg" },
                            { label: "New York", value: "America/New_York" },
                          ]}
                        />

                        <SelectField
                          label="Date format"
                          value={dateFormat}
                          onChange={setDateFormat}
                          options={[
                            { label: "DD/MM/YYYY", value: "DD/MM/YYYY" },
                            { label: "MM/DD/YYYY", value: "MM/DD/YYYY" },
                            { label: "YYYY-MM-DD", value: "YYYY-MM-DD" },
                          ]}
                        />
                      </div>
                    </section>

                    <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
                      <CurrencyDollarIcon className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                      <div>
                        <p className="text-sm font-semibold text-blue-900">
                          Currency configuration
                        </p>
                        <p className="mt-1 text-xs leading-5 text-blue-800">
                          Changing the default currency should not automatically
                          convert existing orders or payments. Historical
                          transactions should retain their original currency.
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {/* SYSTEM */}
                {activeSection === "system" && (
                  <>
                    <section>
                      <SectionHeading
                        title="System information"
                        description="Platform environment and application information."
                      />

                      <div className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200">
                        {[
                          {
                            label: "Application",
                            value: "Krownbraids Admin Portal",
                          },
                          {
                            label: "Environment",
                            value: process.env.NODE_ENV || "Unknown",
                          },
                          {
                            label: "Frontend framework",
                            value: "Next.js",
                          },
                          {
                            label: "Application version",
                            value: "Not configured",
                          },
                          {
                            label: "Backend connection",
                            value: "Not verified",
                          },
                        ].map((item) => (
                          <div
                            key={item.label}
                            className="flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center"
                          >
                            <span className="text-xs text-slate-500">
                              {item.label}
                            </span>
                            <span className="text-sm font-medium text-slate-800">
                              {item.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section>
                      <SectionHeading
                        title="Platform operations"
                        description="Operational tools and maintenance information."
                      />

                      <div className="mt-5 space-y-3">
                        <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-blue-50 p-2.5">
                              <ClockIcon className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-800">
                                System health
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                Live health-check integration not configured.
                              </p>
                            </div>
                          </div>
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                            Unknown
                          </span>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-violet-50 p-2.5">
                              <UserGroupIcon className="h-5 w-5 text-violet-600" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-800">
                                Administrator access
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                Manage administrator permissions separately.
                              </p>
                            </div>
                          </div>
                          <Link
                            href="/dashboard/admins"
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                          >
                            Manage admins
                          </Link>
                        </div>
                      </div>
                    </section>
                  </>
                )}
              </div>

              {/* Panel footer */}
              <div className="flex flex-col justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:px-7">
                <p className="text-xs text-slate-400">
                  Remember to save your changes.
                </p>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  <CheckCircleIcon className="h-4 w-4" />
                  {saving ? "Saving..." : "Save settings"}
                </button>
              </div>
            </main>
          </div>

          {/* Footer */}
          <div className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-400 sm:flex-row">
            <p>Krownbraids Platform Administration</p>
            <p>Platform configuration and preferences</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
