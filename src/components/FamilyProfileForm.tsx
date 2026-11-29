import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Save, Sprout } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useBreatheWise } from "@/hooks/useBreatheWiseState";
import { CITY_PRESETS } from "@/lib/breathewise-data";

export function FamilyProfileForm() {
  const { profile, updateProfile, signOut } = useBreatheWise();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const city = CITY_PRESETS.find((item) => item.name === values.get("city"));
    if (!city) return;
    setSaving(true);
    try {
      await updateProfile({
        display_name: String(values.get("display_name") ?? "").trim(),
        city: city.name,
        latitude: city.lat,
        longitude: city.lon,
        household_size: Number(values.get("household_size")),
        has_pets: values.get("has_pets") === "on",
        has_sensitive_members: values.get("has_sensitive_members") === "on",
      });
      toast.success("Family profile saved.");
    } catch {
      toast.error("Your profile could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-6 px-4 py-10">
      <Link to="/" className="inline-flex items-center gap-2 font-display text-xl font-extrabold"><Sprout /> BreatheWise</Link>
      <h1 className="font-display text-3xl font-extrabold">Your family profile</h1>
      <form key={JSON.stringify(profile)} onSubmit={(event) => void saveProfile(event)} className="space-y-5">
        <label className="block space-y-2 text-sm font-semibold">
          <span>Family name</span>
          <input name="display_name" required maxLength={100} defaultValue={profile.display_name} className="w-full rounded-md border border-input bg-card px-3 py-2" />
        </label>
        <label className="block space-y-2 text-sm font-semibold">
          <span>Home city</span>
          <select name="city" defaultValue={profile.city} className="w-full rounded-md border border-input bg-card px-3 py-2">
            {CITY_PRESETS.map((city) => <option key={city.name}>{city.name}</option>)}
          </select>
        </label>
        <label className="block space-y-2 text-sm font-semibold">
          <span>Household members</span>
          <input name="household_size" type="number" required min={1} step={1} defaultValue={profile.household_size} className="w-full rounded-md border border-input bg-card px-3 py-2" />
        </label>
        <label className="flex items-center gap-3 text-sm font-semibold"><input name="has_pets" type="checkbox" defaultChecked={profile.has_pets} className="size-4 accent-primary" /> Pets at home</label>
        <label className="flex items-center gap-3 text-sm font-semibold"><input name="has_sensitive_members" type="checkbox" defaultChecked={profile.has_sensitive_members} className="size-4 accent-primary" /> Members sensitive to air pollution</label>
        <Button type="submit" disabled={saving}><Save />{saving ? "Saving…" : "Save profile"}</Button>
      </form>
      <div className="flex items-center justify-between border-t border-border pt-5">
        <Button variant="outline" asChild><Link to="/">Back to dashboard</Link></Button>
        <Button variant="ghost" onClick={() => void signOut().then(() => navigate({ to: "/auth", replace: true }))}><LogOut /> Sign out</Button>
      </div>
    </div>
  );
}