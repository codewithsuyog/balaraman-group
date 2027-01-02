'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Mail, Users, GraduationCap, Briefcase, ArrowRight } from 'lucide-react';
import { pi, piStats, team, type Person } from '../data';
import { Figures } from '@/components/Figures';
import { PageHeader, SectionHeading, cardHover, pageMain } from '@/components/ui';



const MemberCard = ({ member, role }: { member: Person, role: string }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const roleTitle = role === 'Ph.D.' ? 'Ph.D. Scholar' : role === 'Postdoc' ? 'Postdoctoral Fellow' : role === 'Masters' ? "Master's Student" : role;
  const altText = member.name ? `${roleTitle} ${member.name}` : 'Team Member';

  return (
    <div className={`reveal group relative bg-surface border border-line rounded-lg overflow-hidden flex flex-col h-full ${cardHover}`}>
      <div className="aspect-[3/4] relative overflow-hidden bg-surface shrink-0">
        {!imgFailed && member.image ? (
          <img 
            src={member.image}
            alt={altText} 
            loading="lazy" decoding="async"
            className="w-full h-full object-cover transition duration-(--dur-slow) ease-(--ease) group-hover:scale-[1.03]"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center opacity-10">
             {role === 'Ph.D.' ? <GraduationCap size={80} /> : role === 'Postdoc' ? <Briefcase size={80} /> : <Users size={80} />}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"></div>
        <div className="absolute bottom-4 left-4 right-4">
           <span className="text-xs font-mono text-accent">{role}</span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex-1">
          <h3 className="text-base font-medium text-foreground mb-1 group-hover:text-accent transition-colors">{member.name}</h3>
          {member.topic && <p className="text-sm text-accent leading-snug mb-2">{member.topic}</p>}
          <p className="text-xs text-foreground leading-relaxed mb-4">
            {member.info ? member.info.split(',').map((part: string, idx: number) => (
              <React.Fragment key={idx}>{part.trim()}<br/></React.Fragment>
            )) : null}
          </p>
        </div>
        
        <div className="mt-auto pt-4">
          {member.email && (
            <a href={`mailto:${member.email}`} className="flex items-center gap-1.5 py-2 -my-2 text-xs font-mono text-accent hover:underline w-full" title={member.email} aria-label={`Email ${member.name}`}>
              <Mail size={14} className="shrink-0" aria-hidden="true" /><span className="truncate">{member.email}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};




export default function TeamPage() {
  
  return (
    <main id="main" className={pageMain}>
      <div className="max-w-7xl mx-auto space-y-14">
        <PageHeader
          title="People"
          intro="A diverse group of researchers dedicated to pioneering sustainable chemistry and advanced catalysis."
          className=""
        />
        
        <section>
          <SectionHeading>Principal investigator</SectionHeading>
          <Link href="/pi" className={`group flex flex-col sm:flex-row overflow-hidden rounded-lg border border-line bg-surface ${cardHover}`}>
            <span className="relative block aspect-4/5 w-full sm:w-52 md:w-60 shrink-0 overflow-hidden bg-raised">
              <Image src="/images/pi/PI Photo 2.webp" alt="" fill priority sizes="(min-width: 640px) 240px, 100vw" className="object-cover object-top" />
            </span>
            <span className="flex flex-col justify-center p-6 md:p-10">
              <span className="font-serif text-3xl md:text-4xl font-bold tracking-tight leading-tight text-foreground">Dr. Ekambaram Balaraman</span>
              <span className="mt-2 text-lg text-secondary">{pi.jobTitle}, {pi.department}</span>
              <span className="mt-4 max-w-2xl text-secondary leading-relaxed">{pi.summary}</span>
              <span className="mt-6 inline-flex items-center gap-1.5 text-accent underline underline-offset-4 decoration-1 group-hover:decoration-2">Career, awards and courses <ArrowRight size={16} aria-hidden="true" /></span>
            </span>
          </Link>
        </section>

        <Figures
          id="mentoring"
          title="Students and researchers"
          link={{ href: '/alumni', label: 'See all alumni' }}
          items={[['Ph.D. completed', piStats.phdCompleted], ['Ph.D. pursuing', piStats.phdPursuing], ['Current postdocs', piStats.currentPostdocs], ['M.Sc. thesis alumni', piStats.mscAlumni], ['Former project fellows', piStats.formerProjectFellows]]}
        />

            {/* Postdocs */}
            {team.postdocs && team.postdocs.length > 0 && (
          <section>
            <SectionHeading count={team.postdocs.length}>Postdoctoral fellows</SectionHeading>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-5">
              {team.postdocs.map((member, i) => <MemberCard key={i} member={member} role="Postdoc" />)}
            </div>
          </section>
        )}

        {/* Ph.D. Scholars */}
        {team.currentPhd && team.currentPhd.length > 0 && (
          <section>
            <SectionHeading count={team.currentPhd.length}>Doctoral scholars</SectionHeading>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-5">
              {team.currentPhd.map((member, i) => <MemberCard key={i} member={member} role="Ph.D." />)}
            </div>
          </section>
        )}

        {/* Project Associates */}
        {team.projectAssociates && team.projectAssociates.length > 0 && (
          <section>
            <SectionHeading count={team.projectAssociates.length}>Project associates</SectionHeading>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-5">
              {team.projectAssociates.map((member, i) => <MemberCard key={i} member={member} role="Project Associate" />)}
            </div>
          </section>
        )}

        {/* Masters */}
        {team.masters && team.masters.length > 0 && (
          <section>
            <SectionHeading count={team.masters.length}>Master&apos;s students</SectionHeading>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-5">
              {team.masters.map((member, i) => <MemberCard key={i} member={member} role="Masters" />)}
            </div>
          </section>
        )}


        <section id="alumni" className="border-t border-line pt-10">
          <SectionHeading className="mb-3">Alumni</SectionHeading>
          <p className="text-secondary mb-4 max-w-xl">Former Ph.D. students, postdocs and Master&apos;s students, and where they are now.</p>
          <Link href="/alumni" className="flex w-fit items-center gap-1.5 text-accent underline underline-offset-4 decoration-1 hover:decoration-2">
            See all alumni <ArrowRight size={16} />
          </Link>
        </section>

      </div>
    </main>
  );
}
