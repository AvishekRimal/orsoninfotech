"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Github, Linkedin, Instagram, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field-error";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import { contactFormSchema, validateWithSchema } from "@/lib/validation";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fieldErrors = await validateWithSchema(contactFormSchema, formData);
    if (fieldErrors) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setIsLoading(true);

    try {
      await apiFetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      toast({
        title: "Message Sent!",
        description:
          "Thank you for reaching out to Orson InfoTech. We'll respond shortly!",
      });
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      toast({
        title: "Error!",
        description:
          err instanceof Error
            ? err.message
            : "Something went wrong while sending your message.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const contactInfo = [
    {
      icon: Mail,
      label: "Email",
      value: "infotech.orson@gmail.com",
      href: "mailto:infotech.orson@gmail.com",
    },
    {
      icon: Phone,
      label: "Phone",
      value: "+977 9802111635",
      href: "tel:+9779802111635",
    },
    {
      icon: MapPin,
      label: "Location",
      value: "Shantinagar-31, Kathmandu, Nepal",
      href: "#",
    },
  ];

  const socialLinks = [
    { icon: Github, label: "GitHub", href: "https://github.com/avishekrimal" },
    {
      icon: Linkedin,
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/avishek-rimal-67a63a22b/",
    },
    {
      icon: Instagram,
      label: "Instagram",
      href: "https://www.instagram.com/rimalavishek/",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="pt-24 sm:pt-28">
        <section className="pt-2 pb-8 sm:pb-10">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="max-w-2xl mx-auto text-center">
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-secondary/10 text-secondary uppercase tracking-wider mb-2.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Contact Us
              </motion.span>
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight mb-2.5 text-foreground leading-tight"
              >
                Get In <span className="gradient-text">Touch</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16 }}
                className="text-xs sm:text-sm md:text-base text-muted-foreground leading-relaxed"
              >
                We&apos;re always excited to discuss new opportunities, collaborate on impactful software projects, or assist with your training needs.
              </motion.p>
            </div>
          </div>
        </section>

        <section className="pb-12 sm:pb-16 lg:pb-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 items-start">
              {/* Contact Info */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2 text-foreground">
                    Let&apos;s Start a Conversation
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    Whether you have a project in mind, need technical consultation, or want to enroll in a training program, reach out through any channel below.
                  </p>
                </div>

                <div className="space-y-3">
                  {contactInfo.map((contact) => (
                    <Card
                      key={contact.label}
                      className="border border-border shadow-xs hover:shadow-card transition-all duration-300"
                    >
                      <CardContent className="p-4">
                        <a
                          href={contact.href}
                          className="flex items-center space-x-3.5 group"
                        >
                          <div className="w-10 h-10 rounded-xl bg-secondary/12 flex items-center justify-center group-hover:bg-secondary/20 transition-colors duration-300 shrink-0">
                            <contact.icon className="w-4 h-4 text-secondary" />
                          </div>
                          <div>
                            <p className="text-[11px] text-muted-foreground">
                              {contact.label}
                            </p>
                            <p className="font-semibold text-xs sm:text-sm text-foreground group-hover:text-secondary transition-colors duration-300">
                              {contact.value}
                            </p>
                          </div>
                        </a>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div>
                  <h4 className="text-base font-semibold mb-4 text-foreground">
                    Follow Us
                  </h4>
                  <div className="flex space-x-3">
                    {socialLinks.map((social) => (
                      <Button key={social.label} variant="outline" size="icon" asChild>
                        <a
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={social.label}
                        >
                          <social.icon className="w-4 h-4" />
                        </a>
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Contact Form Card */}
              <Card className="border border-border shadow-elevated">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg sm:text-xl font-bold">
                    Send Message
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form noValidate onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid md:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="name"
                          className="block text-xs sm:text-sm font-medium mb-1.5 text-foreground"
                        >
                          Name *
                        </label>
                        <Input
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Your full name"
                          className="h-11 text-xs sm:text-sm"
                        />
                        <FieldError message={errors.name} />
                      </div>
                      <div>
                        <label
                          htmlFor="email"
                          className="block text-xs sm:text-sm font-medium mb-1.5 text-foreground"
                        >
                          Email *
                        </label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="you@example.com"
                          className="h-11 text-xs sm:text-sm"
                        />
                        <FieldError message={errors.email} />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="subject"
                        className="block text-xs sm:text-sm font-medium mb-1.5 text-foreground"
                      >
                        Subject *
                      </label>
                      <Input
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        placeholder="What's this about?"
                        className="h-11 text-xs sm:text-sm"
                      />
                      <FieldError message={errors.subject} />
                    </div>

                    <div>
                      <label
                        htmlFor="message"
                        className="block text-xs sm:text-sm font-medium mb-1.5 text-foreground"
                      >
                        Message *
                      </label>
                      <Textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        placeholder="Your message..."
                        rows={5}
                        className="resize-none text-xs sm:text-sm min-h-[120px]"
                      />
                      <FieldError message={errors.message} />
                    </div>

                    <Button
                      type="submit"
                      variant="gradient"
                      size="lg"
                      className="w-full"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        "Sending..."
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Send Message
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
