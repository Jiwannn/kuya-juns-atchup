"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Mail, Phone, Calendar, Users as UsersIcon } from "lucide-react";

interface Inquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  event_type: string;
  event_date: string;
  estimated_guests: number;
  budget_range: string;
  message: string;
  status: string;
  created_at: string;
}

export default function AdminCatering() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === 'admin';

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
    fetchInquiries();
  }, [status, router]);

  const fetchInquiries = async () => {
    try {
      const response = await fetch("/api/catering");
      const data = await response.json();
      setInquiries(data);
    } catch (error) {
      console.error("Error fetching inquiries:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) return <div>Access Denied</div>;
  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="section-title">Catering Inquiries</h1>
      <div className="space-y-4">
        {inquiries.map((inquiry) => (
          <div key={inquiry.id} className="card p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-semibold">{inquiry.name}</h2>
                <p className="text-stone-600">{inquiry.event_type}</p>
              </div>
              <span className={`badge ${inquiry.status === 'new' ? 'badge-success' : inquiry.status === 'contacted' ? 'badge-warning' : 'badge-primary'}`}>
                {inquiry.status}
              </span>
            </div>
            <div className="grid md:grid-cols-4 gap-4 mb-4">
              <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-stone-400" /><a href={`mailto:${inquiry.email}`} className="text-[#c17817] hover:underline">{inquiry.email}</a></div>
              <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-stone-400" /><a href={`tel:${inquiry.phone}`} className="text-[#c17817] hover:underline">{inquiry.phone}</a></div>
              <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-stone-400" /><span>{new Date(inquiry.event_date).toLocaleDateString()}</span></div>
              <div className="flex items-center gap-2"><UsersIcon className="w-4 h-4 text-stone-400" /><span>{inquiry.estimated_guests} guests</span></div>
            </div>
            {inquiry.message && <div className="bg-[#f5e6d3] p-3 rounded-lg mb-3"><p className="text-stone-700">{inquiry.message}</p></div>}
            <div className="flex justify-between items-center text-sm text-stone-500">
              <span>Budget: {inquiry.budget_range || 'Not specified'}</span>
              <span>Received: {new Date(inquiry.created_at).toLocaleString()}</span>
            </div>
          </div>
        ))}
        {inquiries.length === 0 && <div className="text-center py-12"><p className="text-stone-500">No catering inquiries yet</p></div>}
      </div>
    </div>
  );
}