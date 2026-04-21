import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import {
  FaBook,
  FaCalendarAlt,
  FaBell,
  FaClipboardList,
  FaClock,
  FaMapMarkerAlt,
  FaUser,
  FaSyncAlt,
  FaExclamationTriangle,
  FaCheckCircle
} from "react-icons/fa";

const EtudiantDashboard = () => {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [prochainCours, setProchainCours] = useState(null);
  const [assignmentsUrgents, setAssignmentsUrgents] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.get("/dashboard/etudiant");
      setProchainCours(res.data.prochainCours);
      setAssignmentsUrgents(res.data.assignmentsUrgents || []);
      setNotifications(res.data.notifications || []);
    } catch (error) {
      console.error("Erreur dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const today = new Date();
  const dateFormatted = today.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header skeleton */}
          <div className="flex justify-between items-center">
            <div className="space-y-2">
              <div className="h-8 bg-slate-200 rounded-lg w-48 animate-pulse" />
              <div className="h-4 bg-slate-200 rounded w-32 animate-pulse" />
            </div>
            <div className="h-10 bg-slate-200 rounded-xl w-28 animate-pulse" />
          </div>
          {/* Grid skeleton */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-56 bg-slate-100 rounded-2xl animate-pulse" />
              <div className="h-40 bg-white rounded-2xl border animate-pulse" />
            </div>
            <div className="space-y-6">
              <div className="h-64 bg-white rounded-2xl border animate-pulse" />
              <div className="grid grid-cols-2 gap-4">
                <div className="h-24 bg-white rounded-xl border animate-pulse" />
                <div className="h-24 bg-white rounded-xl border animate-pulse" />
                <div className="h-24 bg-white rounded-xl border animate-pulse" />
                <div className="h-24 bg-white rounded-xl border animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* HEADER - amélioré */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
                Bonjour {user?.prenom} {user?.nom}
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3 capitalize">
              {dateFormatted}
            </p>
          </div>

          <button
            onClick={fetchDashboard}
            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:border-blue-300 hover:text-blue-600 hover:shadow-md transition-all duration-200 text-sm font-semibold"
          >
            <FaSyncAlt size={13} className="group-hover:rotate-180 transition-transform" />
            <span>Rafraîchir</span>
          </button>
        </div>

        {/* GRID */}
        <div className="grid lg:grid-cols-3 gap-6">

          {/* LEFT SIDE */}
          <div className="lg:col-span-2 space-y-6">

            {/* PROCHAIN COURS - design amélioré */}
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white p-6 rounded-2xl shadow-xl shadow-blue-500/20">
              {/* Décoration de fond */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                    <FaCalendarAlt size={14} />
                  </div>
                  <span className="text-[11px] font-bold tracking-wider uppercase opacity-80">
                    PROCHAIN COURS
                  </span>
                </div>

                {prochainCours ? (
                  <>
                    <h2 className="text-xl sm:text-2xl font-bold mb-1">{prochainCours.nom}</h2>
                    <p className="text-blue-100 text-sm font-medium mb-4">{prochainCours.code}</p>

                    <div className="flex flex-wrap gap-3 mb-6">
                      <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2 text-sm">
                        <FaClock size={12} />
                        <span>{prochainCours.heure}</span>
                      </div>
                      <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2 text-sm">
                        <FaMapMarkerAlt size={12} />
                        <span>Salle {prochainCours.salle}</span>
                      </div>
                      <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2 text-sm">
                        <FaUser size={12} />
                        <span>{prochainCours.professeur}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => (window.location.href = "/etudiant/cours")}
                      className="bg-white/20 hover:bg-white/30 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105"
                    >
                      Accéder au cours →
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-3 py-6">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <FaCheckCircle size={16} />
                    </div>
                    <p className="text-blue-100 text-sm">
                      Aucun cours programmé aujourd’hui
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* DEVOIRS URGENTS - design amélioré */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <FaClipboardList className="text-amber-600" size={16} />
                  <h3 className="font-bold text-slate-800">Devoirs urgents</h3>
                  {assignmentsUrgents.length > 0 && (
                    <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-bold rounded-full">
                      {assignmentsUrgents.length}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5 space-y-3">
                {assignmentsUrgents.length > 0 ? (
                  assignmentsUrgents.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl border border-red-100 hover:shadow-md hover:border-red-200 transition-all duration-200 cursor-pointer group"
                      onClick={() => (window.location.href = "/etudiant/devoirs")}
                    >
                      <div className="flex-1">
                        <p className="font-bold text-slate-800 text-sm group-hover:text-red-700 transition-colors">
                          {a.titre}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <p className="text-xs text-red-600 font-medium">
                            {a.cours}
                          </p>
                          <span className="w-1 h-1 bg-red-300 rounded-full" />
                          <p className="text-[10px] text-red-500 font-medium">
                            À rendre : {a.deadline}
                          </p>
                        </div>
                      </div>
                      <FaExclamationTriangle 
                        size={16} 
                        className="text-red-500 group-hover:scale-110 transition-transform shrink-0 ml-3" 
                      />
                    </div>
                  ))
                ) : (
                  <div className="flex items-center gap-3 py-8 justify-center">
                    <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                      <FaCheckCircle className="text-emerald-500" size={14} />
                    </div>
                    <span className="text-sm text-slate-500 font-medium">
                      Aucun devoir urgent
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="space-y-6">

            {/* NOTIFICATIONS - design amélioré */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <FaBell className="text-blue-600" size={16} />
                  <h3 className="font-bold text-slate-800">Notifications</h3>
                </div>
              </div>

              <div className="divide-y divide-slate-50 max-h-96 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((n, idx) => (
                    <div
                      key={n.id || idx}
                      className="px-6 py-4 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <p className="text-sm font-medium text-slate-700">{n.message}</p>
                      <p className="text-[10px] text-slate-400 mt-1.5">{n.date}</p>
                    </div>
                  ))
                ) : (
                  <div className="px-6 py-12 text-center">
                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <FaBell className="text-slate-300" size={18} />
                    </div>
                    <p className="text-sm text-slate-500">Aucune notification</p>
                  </div>
                )}
              </div>
            </div>

            {/* ACTIONS RAPIDES - design amélioré */}
            <div className="grid grid-cols-2 gap-3">
              <ActionCard icon={<FaBook size={20} />} label="Cours" link="/etudiant/cours" />
              <ActionCard icon={<FaClipboardList size={20} />} label="Devoirs" link="/etudiant/devoirs" />
              <ActionCard icon={<FaCalendarAlt size={20} />} label="Planning" link="/etudiant/emploi-du-temps" />
              <ActionCard icon={<FaBell size={20} />} label="Demandes" link="/etudiant/mes-demandes" />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

/* COMPONENT - design amélioré */
const ActionCard = ({ icon, label, link }) => {
  return (
    <button
      onClick={() => (window.location.href = link)}
      className="group bg-white p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all duration-200 text-center"
    >
      <div className="flex justify-center mb-2 text-blue-600 group-hover:scale-110 group-hover:text-blue-700 transition-all duration-200">
        {icon}
      </div>
      <p className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">
        {label}
      </p>
    </button>
  );
};

export default EtudiantDashboard;