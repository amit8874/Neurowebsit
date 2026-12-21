import React, { useState } from 'react';
import { Award, BookOpen, HeartPulse, GraduationCap, Building2, UserCheck, ShieldCheck } from 'lucide-react';
import { useData } from '../context/DataContext';
import drDewanshImg from '../assets/dr.dewan.jpeg';

export default function About() {
  const { siteInfo, aboutData } = useData();
  const [activeTab, setActiveTab] = useState('credentials');

  const tabs = [
    { id: 'credentials', label: 'Credentials', icon: <GraduationCap size={18} /> },
    { id: 'experience', label: 'Specialization', icon: <Award size={18} /> },
    { id: 'philosophy', label: 'Research & Affiliations', icon: <BookOpen size={18} /> }
  ];

  const credentialsList = aboutData?.credentials?.length > 0 ? aboutData.credentials : [
    {
      id: 'cred-1',
      degree: 'DM - Neuroradiology',
      institution: 'Sree Chitra Tirunal Institute for Medical Sciences and Technology (SCTIMST), Trivandrum',
      highlight: '• An Institution of National Importance (INI) Under GOI'
    },
    {
      id: 'cred-2',
      degree: 'MD - Radiodiagnosis',
      institution: 'Advanced postgraduate degree specializing in neuro-imaging & diagnostic radiology',
      highlight: ''
    },
    {
      id: 'cred-3',
      degree: 'MBBS',
      institution: 'Core medical degree establishing foundational clinical and surgical competence',
      highlight: ''
    }
  ];

  const specsList = aboutData?.specializations?.length > 0 ? aboutData.specializations : [
    {
      id: 'spec-1',
      title: 'Consultant Interventional Neuroradiologist',
      subtitle: 'Apollomedics Super Speciality Hospital, Lucknow',
      description: 'Specializing in acute mechanical thrombectomy, aneurysm coiling, flow diversion, AVM/MMA embolization, and spinal vascular care.'
    },
    {
      id: 'spec-2',
      title: '8+ Years Specialized Expertise',
      subtitle: '',
      description: 'Extensive clinical experience in endovascular stroke care, diagnostic 3D cerebral angiograms, and non-surgical neurovascular treatments.'
    }
  ];

  const affsList = aboutData?.affiliations?.length > 0 ? aboutData.affiliations : [
    {
      id: 'aff-1',
      title: 'ISVIR-UP Executive Member',
      description: 'Executive member of Indian Society of Vascular and Interventional Radiology (UP Chapter).'
    },
    {
      id: 'aff-2',
      title: 'Research & Thesis',
      description: 'Pioneered thesis on brain dAVF neurocognitive implications, MRA role in CCF, and identified the central non-enhancement sign in carotid body tumors.'
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'credentials':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', textAlign: 'left' }}>
            {credentialsList.map((cred, idx) => (
              <div
                key={cred.id || idx}
                style={{
                  padding: '14px 18px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-glass)'
                }}
              >
                <p style={{ fontWeight: 800, fontSize: '1.05rem', color: idx === 0 ? 'var(--accent-teal)' : 'var(--text-primary)', margin: 0 }}>
                  {cred.degree}
                </p>
                {cred.institution && (
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px', margin: 0 }}>
                    {cred.institution}
                  </p>
                )}
                {cred.highlight && (
                  <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-teal)', marginTop: '4px', margin: 0 }}>
                    {cred.highlight}
                  </p>
                )}
              </div>
            ))}
          </div>
        );
      case 'experience':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', textAlign: 'left' }}>
            {specsList.map((spec, idx) => (
              <div key={spec.id || idx} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                {idx === 0 ? (
                  <Building2 size={20} color="var(--accent-teal)" style={{ flexShrink: 0, marginTop: '2px' }} />
                ) : (
                  <ShieldCheck size={20} color="var(--accent-teal)" style={{ flexShrink: 0, marginTop: '2px' }} />
                )}
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.975rem', margin: 0 }}>{spec.title}</p>
                  {spec.subtitle && (
                    <p style={{ fontSize: '0.875rem', color: 'var(--accent-teal)', fontWeight: 600, margin: '2px 0 4px' }}>
                      {spec.subtitle}
                    </p>
                  )}
                  {spec.description && (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.5' }}>
                      {spec.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        );
      case 'philosophy':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
            {affsList.map((aff, idx) => (
              <div key={aff.id || idx} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                {idx === 0 ? (
                  <UserCheck size={20} color="var(--accent-teal)" style={{ flexShrink: 0, marginTop: '2px' }} />
                ) : (
                  <BookOpen size={20} color="var(--accent-teal)" style={{ flexShrink: 0, marginTop: '2px' }} />
                )}
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.975rem', margin: 0 }}>{aff.title}</p>
                  {aff.description && (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '2px 0 6px', lineHeight: '1.5' }}>
                      {aff.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
            <a href="/research-consulting" style={{ color: 'var(--accent-teal)', fontWeight: 700 }}>Research &amp; Consulting →</a>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <section
      id="about"
      className="relative overflow-hidden"
      style={{
        paddingTop: '64px',
        paddingBottom: '64px',
        backgroundColor: 'var(--bg-primary)',
        transition: 'background-color var(--transition-normal)',
        width: '100%',
        maxWidth: '100%',
        overflow: 'hidden'
      }}
    >
      {/* Background Blobs */}
      <div className="glow-blob glow-blob-teal" style={{ top: '15%', right: '5%', opacity: 0.1 }} />
      <div className="glow-blob glow-blob-blue" style={{ bottom: '10%', left: '5%', opacity: 0.1 }} />

      <div className="container relative z-10">
               {/* Section Header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '40px' }}>
          <span className="section-tag" style={{ marginBottom: '8px' }}>About The Specialist</span>
          <h2 className="section-title" style={{ fontSize: '2.4rem', marginBottom: '12px' }}>
            About {siteInfo.doctorName}
          </h2>
          <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', maxWidth: '780px', margin: 0 }}>
            {siteInfo.doctorTitle} • {siteInfo.hospitalName}
          </p>
        </div>

        {/* 2-Column Grid: Biography & Big Full-Height Doctor Image */}
        <div className="about-grid" style={{
          display: 'grid',
          gridTemplateColumns: '1.05fr 0.95fr',
          gap: '40px',
          alignItems: 'center',
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box'
        }}>
          
          {/* Left Column: Detailed Biography Text */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            textAlign: 'left',
            justifyContent: 'center',
            minWidth: 0,
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box'
          }}>
            
            <p style={{
              fontSize: '1.025rem',
              color: 'var(--text-primary)',
              lineHeight: '1.7',
              margin: 0
            }}>
              {aboutData?.bioParagraph1 ? (
                aboutData.bioParagraph1
              ) : (
                <>
                  <strong>{siteInfo.doctorName}</strong> is a {siteInfo.doctorTitle} at {siteInfo.hospitalName}. He holds <strong>{siteInfo.doctorQual}</strong> from {siteInfo.doctorAffiliation}, specializing in comprehensive neuro-interventional treatments.
                </>
              )}
            </p>

            <p style={{
              fontSize: '0.975rem',
              color: 'var(--text-secondary)',
              lineHeight: '1.7',
              margin: 0
            }}>
              {aboutData?.bioParagraph2 ? (
                aboutData.bioParagraph2
              ) : (
                <>
                  With {siteInfo.experienceYears} of clinical specialization, he is an expert in keyhole neuro-interventions including mechanical thrombectomy for stroke, aneurysm coiling, flow diversion, AVM/MMA embolization, and spinal vascular care.
                </>
              )}
            </p>

            {/* Interactive Tabs Box for Credentials & Highlights */}
            <div className="glass-panel about-glass-box" style={{
              marginTop: '10px',
              padding: '20px 24px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-md)',
              width: '100%',
              maxWidth: '100%',
              boxSizing: 'border-box',
              minWidth: 0,
              overflow: 'hidden'
            }}>
              <div className="about-tabs-header" style={{
                display: 'flex',
                borderBottom: '1px solid var(--border-color)',
                marginBottom: '16px',
                gap: '6px',
                overflowX: 'auto',
                whiteSpace: 'nowrap',
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box'
              }}>
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className="about-tab-btn"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 14px',
                        fontSize: '0.875rem',
                        fontWeight: isActive ? 700 : 500,
                        border: 'none',
                        background: 'none',
                        color: isActive ? 'var(--accent-teal)' : 'var(--text-muted)',
                        borderBottom: isActive ? '2px solid var(--accent-teal)' : '2px solid transparent',
                        cursor: 'pointer',
                        transition: 'all var(--transition-fast)',
                        marginBottom: '-1px',
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div style={{ minWidth: 0, width: '100%' }}>
                {renderTabContent()}
              </div>
            </div>

          </div>

          {/* Right Column: Big Full Image of Dr. Dewansh Mishra */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            minHeight: '620px',
            minWidth: 0
          }}>
            <div className="glass-panel about-doctor-card" style={{
              width: '100%',
              height: '100%',
              minHeight: '620px',
              maxHeight: '820px',
              borderRadius: 'var(--radius-xl)',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-xl)',
              border: '1.5px solid var(--border-color)',
              backgroundColor: 'var(--bg-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              padding: 0
            }}>
              {/* Subtle ambient blurred backdrop matching the image colors */}
              <div style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url(${siteInfo.doctorPhoto || drDewanshImg})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: 'blur(28px) brightness(0.4)',
                transform: 'scale(1.2)',
                opacity: 0.65
              }} />

              {/* Main doctor image — fully contained so 100% of the image displays */}
              <img
                src={siteInfo.doctorPhoto || drDewanshImg}
                alt={`${siteInfo.doctorName || 'Dr. Dewansh Mishra'} - Neurointervention Specialist`}
                style={{
                  position: 'relative',
                  zIndex: 2,
                  width: '100%',
                  height: '100%',
                  maxHeight: '800px',
                  objectFit: 'contain',
                  objectPosition: 'center center',
                  display: 'block'
                }}
              />
            </div>
          </div>

        </div>

      </div>

      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 992px) {
          .about-grid {
            grid-template-columns: 1fr !important;
            gap: 28px !important;
            width: 100% !important;
          }
          .about-grid > div {
            min-width: 0 !important;
            width: 100% !important;
          }
          .about-grid > div:last-child {
            min-height: 520px !important;
          }
          .about-doctor-card {
            min-height: 520px !important;
            max-height: 700px !important;
          }
        }
        @media (max-width: 640px) {
          #about {
            padding-top: 45px !important;
            padding-bottom: 45px !important;
            overflow-x: hidden !important;
          }
          #about .section-title {
            font-size: 1.6rem !important;
          }
          .about-grid {
            gap: 24px !important;
            width: 100% !important;
          }
          .about-grid > div {
            min-width: 0 !important;
            width: 100% !important;
            box-sizing: border-box !important;
          }
          .about-grid > div:last-child {
            min-height: 440px !important;
            max-height: 580px !important;
            height: auto !important;
          }
          .about-doctor-card {
            min-height: 440px !important;
            max-height: 580px !important;
            height: auto !important;
          }
          .about-tabs-header {
            overflow-x: auto !important;
            white-space: nowrap !important;
            padding-bottom: 4px !important;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            width: 100% !important;
          }
          .about-tabs-header::-webkit-scrollbar {
            display: none;
          }
          .about-tab-btn {
            padding: 6px 10px !important;
            font-size: 0.775rem !important;
            white-space: nowrap !important;
            flex-shrink: 0 !important;
          }
          .about-glass-box {
            padding: 14px 12px !important;
            width: 100% !important;
            box-sizing: border-box !important;
          }
        }
      `}</style>
    </section>
  );
}
