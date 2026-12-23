import { useLanguage } from "@/lib/i18n-context";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function Contact() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-5xl">
      {/* Content */}
      <div className="py-4">
        <div
          className="space-y-6"
        >
          <header>
            <h1 className="text-3xl font-medium tracking-tight">{t("contactTheTeam")}</h1>
            <p className="text-muted-foreground mt-2">{t("contactQuestion")}</p>
          </header>

          <div className="grid gap-6 lg:grid-cols-[minmax(280px,1fr)_2fr]">
            {/* Contact Info */}
            <div className="space-y-6 md:col-span-1">
              <div className="bg-card border rounded-xl p-6 flex flex-col gap-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground break-all">
                  <Mail className="size-4 shrink-0" />
                  <span>hello@bengalurucost.com</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground break-all">
                  <Phone className="size-4 shrink-0" />
                  <span>+91 98765 43210</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground break-all">
                  <MapPin className="size-4 shrink-0" />
                  <span>Indiranagar, Bengaluru</span>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="bg-card border rounded-xl p-6">
              <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="contact-name" className="text-sm font-medium">{t("name")}</label>
                    <Input id="contact-name" className="bg-background" />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="contact-email" className="text-sm font-medium">{t("email")}</label>
                    <Input type="email" id="contact-email" className="bg-background" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label htmlFor="contact-message" className="text-sm font-medium">{t("message")}</label>
                  <Textarea id="contact-message" className="min-h-[120px] resize-none bg-background" />
                </div>
                <Button className="w-full sm:w-auto mt-2">
                  <Send className="size-4" />
                  {t("sendMessage")}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
