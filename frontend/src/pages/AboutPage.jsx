import React from 'react';
import { Sparkles, CalendarClock, Send, Layers, UserCheck } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { PostKaroLogo } from '../components/common/PostKaroLogo';

export const AboutPage = () => {
  const highlights = [
    {
      icon: Sparkles,
      title: 'AI-Assisted Creation',
      description: 'Draft platform-tailored posts, hashtags, and campaign briefs with intelligent assistance.',
    },
    {
      icon: CalendarClock,
      title: 'Structured Scheduling',
      description: 'Plan your content calendar, manage drafts, and route posts through editorial approval.',
    },
    {
      icon: Send,
      title: 'Multi-Channel Publishing',
      description: 'Publish consistently across LinkedIn, Instagram, Facebook, YouTube, and newsletters.',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="About PostKaro"
        subtitle="Your social media. Your momentum."
      />

      {/* Hero Brand Banner */}
      <div className="rounded-2xl overflow-hidden border border-[#E5E8DE] dark:border-[#303A49] bg-postkaro-gradient text-[#F4F6F8] shadow-surface-md">
        <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#102C2A]/25 backdrop-blur-[1px]">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F6F8]/15 border border-[#F4F6F8]/25 text-xs font-semibold text-[#D5F36A]">
              <span>Create. Schedule. Publish.</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
              PostKaro
            </h2>
            <p className="text-sm sm:text-base text-[#F4F6F8]/90 leading-relaxed">
              An intelligent social media management platform for modern businesses and creators.
            </p>
          </div>

          <div className="shrink-0 bg-white/95 dark:bg-[#1E2430]/95 px-5 py-4 rounded-xl border border-white/30 dark:border-[#303A49] shadow-surface">
            <PostKaroLogo showTagline size="lg" />
          </div>
        </div>
      </div>

      {/* Product Information & Creator Attribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#397A67] dark:text-[#D5F36A]" />
              <span>Platform Capabilities</span>
            </CardTitle>
            <CardDescription>
              Built to streamline every stage of your social media workflow
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-4 rounded-xl bg-[#F6F5EF] dark:bg-[#202633] border border-[#E5E8DE] dark:border-[#303A49] space-y-2"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#102C2A] dark:bg-[#D5F36A]/15 text-[#D5F36A] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-display font-semibold text-[#202725] dark:text-[#F4F6F8]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#65736D] dark:text-[#A6B0BE] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#397A67] dark:text-[#D5F36A]" />
              <span>Product &amp; Creator</span>
            </CardTitle>
            <CardDescription>Application identity and attribution</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-[#E5E8DE] dark:border-[#303A49]">
                <dt className="text-[#65736D] dark:text-[#A6B0BE] font-medium">Product</dt>
                <dd className="font-semibold text-[#202725] dark:text-[#F4F6F8]">PostKaro</dd>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#E5E8DE] dark:border-[#303A49]">
                <dt className="text-[#65736D] dark:text-[#A6B0BE] font-medium">Tagline</dt>
                <dd className="font-semibold text-[#397A67] dark:text-[#D5F36A]">
                  Create. Schedule. Publish.
                </dd>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#E5E8DE] dark:border-[#303A49]">
                <dt className="text-[#65736D] dark:text-[#A6B0BE] font-medium">Description</dt>
                <dd className="font-medium text-[#202725] dark:text-[#F4F6F8] text-right">
                  Social Media Management Platform
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#65736D] dark:text-[#A6B0BE] font-medium">Creator</dt>
                <dd>
                  <Badge variant="brand">Basak Pramanik</Badge>
                </dd>
              </div>
            </dl>

            <div className="p-3 rounded-lg bg-[#F6F5EF] dark:bg-[#202633] border border-[#E5E8DE] dark:border-[#303A49] text-center">
              <p className="text-xs font-semibold text-[#202725] dark:text-[#F4F6F8]">
                Created by Basak Pramanik
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
