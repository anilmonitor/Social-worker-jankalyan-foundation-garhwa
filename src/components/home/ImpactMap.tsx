'use client';
import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from './ImpactMap.module.css';
import type { CityImpactRecord, StatsRecord } from '@/types';
import { MapPin, Users, Utensils, HeartHandshake } from 'lucide-react';

interface CityNode {
  name: string;
  x: number; // % in SVG box
  y: number;
  fallbackMeals: number;
  fallbackVolunteers: number;
  fallbackDrives: number;
}

const CITY_NODES: CityNode[] = [
  { name: 'Garhwa', x: 60, y: 44, fallbackMeals: 650, fallbackVolunteers: 10, fallbackDrives: 4 },
  { name: 'Delhi', x: 38, y: 26, fallbackMeals: 920, fallbackVolunteers: 14, fallbackDrives: 6 },
  { name: 'Jaipur', x: 30, y: 36, fallbackMeals: 420, fallbackVolunteers: 7, fallbackDrives: 3 },
  { name: 'Kolkata', x: 74, y: 47, fallbackMeals: 540, fallbackVolunteers: 9, fallbackDrives: 4 },
  { name: 'Mumbai', x: 24, y: 60, fallbackMeals: 730, fallbackVolunteers: 12, fallbackDrives: 5 },
  { name: 'Pune', x: 28, y: 65, fallbackMeals: 300, fallbackVolunteers: 6, fallbackDrives: 2 },
  { name: 'Hyderabad', x: 43, y: 67, fallbackMeals: 560, fallbackVolunteers: 8, fallbackDrives: 4 },
  { name: 'Bengaluru', x: 38, y: 81, fallbackMeals: 410, fallbackVolunteers: 10, fallbackDrives: 3 },
];

export default function ImpactMap() {
  const [selectedCity, setSelectedCity] = useState<string>('Garhwa');
  const [cityStats, setCityStats] = useState<CityImpactRecord[]>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await axios.get<StatsRecord>('/api/stats');
        if (active && res.data.cityImpact) {
          setCityStats(res.data.cityImpact);
        }
      } catch (err) {
        console.error('ImpactMap fetch error:', err);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const getCityInfo = (node: CityNode) => {
    const live = cityStats.find((c) => c.city.toLowerCase() === node.name.toLowerCase());
    return {
      city: node.name,
      mealsServed: live?.mealsServed || node.fallbackMeals,
      volunteers: live?.volunteers || node.fallbackVolunteers,
      donors: live?.donors || 1,
      drives: live?.drives || node.fallbackDrives,
    };
  };

  const activeNode = CITY_NODES.find((c) => c.name === selectedCity) || CITY_NODES[0];
  const activeInfo = getCityInfo(activeNode);

  return (
    <section className={styles.section}>
      <div className="container">
        <div className={styles.header}>
          <span className={styles.kicker}>Pan-India Footprint</span>
          <h2>Spreading Kindness Across India</h2>
          <p>
            Tap any city hub to explore live meal drives, local donors, and active
            ground volunteers.
          </p>
        </div>

        <div className={styles.mapCard}>
          <div className={styles.mapVisual}>
            {/* Stylized India Silhouette SVG */}
            <svg
              viewBox="0 0 400 460"
              className={styles.indiaSvg}
              role="img"
              aria-label="Interactive map of India showing active Social Worker Jankalyan Foundation Garhwa hubs"
            >
              <defs>
                <linearGradient id="indiaFill" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fff7ed" />
                  <stop offset="100%" stopColor="#ffedd5" />
                </linearGradient>
              </defs>
              <path
                d="M150 24 L182 32 L198 54 L186 78 L206 98 L235 116 L278 134 L318 128 L345 148 L334 182 L302 188 L286 214 L256 238 L224 276 L204 318 L184 366 L160 422 L144 432 L126 394 L112 342 L96 290 L82 246 L52 212 L46 178 L78 164 L96 132 L114 96 L132 54 Z"
                fill="url(#indiaFill)"
                stroke="#fdba74"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </svg>

            {CITY_NODES.map((city) => {
              const isSelected = city.name === selectedCity;
              return (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => setSelectedCity(city.name)}
                  className={`${styles.cityPin} ${isSelected ? styles.pinSelected : ''}`}
                  style={{ top: `${city.y}%`, left: `${city.x}%` }}
                  aria-label={`Select ${city.name}`}
                >
                  <span className={styles.pinDot}>
                    <MapPin size={14} />
                  </span>
                  <span className={styles.pinLabel}>{city.name}</span>
                </button>
              );
            })}
          </div>

          <div className={styles.detailsPanel}>
            <div className={styles.cityPills}>
              {CITY_NODES.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedCity(c.name)}
                  className={`${styles.cityPill} ${
                    c.name === selectedCity ? styles.cityPillActive : ''
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className={styles.activeCityCard}>
              <div className={styles.activeHeader}>
                <div>
                  <span className={styles.hubBadge}>Active City Hub</span>
                  <h3>{activeInfo.city} Chapter</h3>
                </div>
                <div className={styles.cityPinBadge}>
                  <MapPin size={18} />
                </div>
              </div>

              <div className={styles.cityMetrics}>
                <div className={styles.metricBox}>
                  <Utensils size={18} color="var(--primary-hover)" />
                  <div>
                    <strong>{activeInfo.mealsServed.toLocaleString('en-IN')}+</strong>
                    <span>Meals Served</span>
                  </div>
                </div>
                <div className={styles.metricBox}>
                  <Users size={18} color="var(--accent)" />
                  <div>
                    <strong>{activeInfo.volunteers}</strong>
                    <span>Active Volunteers</span>
                  </div>
                </div>
                <div className={styles.metricBox}>
                  <HeartHandshake size={18} color="#2563eb" />
                  <div>
                    <strong>{activeInfo.donors}</strong>
                    <span>Community Donors</span>
                  </div>
                </div>
              </div>

              <p className={styles.cityNote}>
                Our {activeInfo.city} volunteers coordinate verified surplus pickups and
                weekend community kitchen drives near hospitals and railway stations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
