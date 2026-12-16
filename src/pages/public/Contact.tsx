import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { toast } from "react-hot-toast";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSending(false);
    toast.success("Message sent. We will get back to you soon.");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <div className="px-4 py-12 md:px-8 lg:px-10 max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-neutral-900 mb-6">Contact us</h1>
          <p className="text-neutral-600 mb-10">
            Have a question about an order or our products? Send us a message
            and we will reply as soon as possible.
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <div className="mb-4">
              <label className="label">Message</label>
              <textarea
                className="input"
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>
            <Button type="submit" disabled={sending} className="w-full">
              {sending ? "Sending…" : "Send message"}
            </Button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
