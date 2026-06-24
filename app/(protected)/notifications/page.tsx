import db from "@/lib/db";
import React from "react";
import { Bell, Calendar, CheckCircle2, XCircle, Clock } from "lucide-react";
import { Prisma } from "@prisma/client";

type AppointmentWithDetails = Prisma.AppointmentGetPayload<{
  include: {
    patient: { select: { first_name: true; last_name: true } };
    doctor: { select: { name: true } };
  };
}>;

export default async function NotificationsPage() {
  const latestAppointments: AppointmentWithDetails[] = await db.appointment.findMany({
    take: 10,
    orderBy: {
      created_at: "desc",
    },
    include: {
      patient: {
        select: { first_name: true, last_name: true },
      },
      doctor: {
        select: { name: true },
      },
    },
  });

  const getStatusDetails = (status: string) => {
    switch (status) {
      case "PENDING":
        return { icon: <Clock className="text-yellow-500 w-5 h-5" />, bg: "bg-yellow-50", text: "Appointment Pending" };
      case "SCHEDULED":
        return { icon: <Calendar className="text-blue-500 w-5 h-5" />, bg: "bg-blue-50", text: "Appointment Scheduled Successfully" };
      case "CANCELLED":
        return { icon: <XCircle className="text-red-500 w-5 h-5" />, bg: "bg-red-50", text: "Appointment Cancelled" };
      case "COMPLETED":
        return { icon: <CheckCircle2 className="text-green-500 w-5 h-5" />, bg: "bg-green-50", text: "Appointment Completed" };
      default:
        return { icon: <Bell className="text-gray-500 w-5 h-5" />, bg: "bg-gray-50", text: "New Notification" };
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Bell className="w-8 h-8 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-800">System Notifications</h1>
      </div>

      {latestAppointments.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-500 border border-gray-100">
          <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          No notifications available at the moment.
        </div>
      ) : (
        <div className="space-y-4">
          {latestAppointments.map((app: AppointmentWithDetails) => {
            const details = getStatusDetails(app.status);
            return (
              <div 
                key={app.id} 
                className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 shadow-sm bg-white hover:shadow-md transition-all duration-200"
              >
                <div className={`p-2.5 rounded-lg ${details.bg}`}>
                  {details.icon}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="font-semibold text-gray-800">
                      {details.text} - {app.type}
                    </h3>
                    <span className="text-xs text-gray-400">
                      {new Date(app.created_at).toLocaleString("en-US")}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mt-1">
                    Patient: <span className="font-medium text-gray-900">{app.patient.first_name} {app.patient.last_name}</span> with Dr. <span className="font-medium text-gray-900">{app.doctor.name}</span>
                  </p>
                  
                  {app.note && (
                    <p className="text-xs text-gray-400 mt-1 bg-gray-50 p-1.5 rounded italic">
                      Note: {app.note}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}