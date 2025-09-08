import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'

export default async function StaffDashboard() {
  const session = await auth()
  
  if (!session || !session.user || session.user.role !== 'STAFF') {
    redirect('/login/staff')
  }

  const staffUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { staff: true }
  })

  // Get some general statistics
  const studentCount = await prisma.user.count({ where: { role: 'STUDENT' } })
  const teamleadCount = await prisma.user.count({ where: { role: 'TEAMLEAD' } })
  const hostelCount = await prisma.user.count({ where: { role: 'HOSTEL' } })

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Staff Dashboard</h1>
      
      {/* Staff Info */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Staff Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-500">Name</label>
            <p className="font-medium">{staffUser?.name}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Staff UID</label>
            <p className="font-medium">{staffUser?.staff?.uid}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Email</label>
            <p className="font-medium">{staffUser?.email}</p>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Total Students</h3>
          <p className="text-2xl font-bold text-blue-600">{studentCount}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Team Leads</h3>
          <p className="text-2xl font-bold text-orange-600">{teamleadCount}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Hostels</h3>
          <p className="text-2xl font-bold text-purple-600">{hostelCount}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <a
            href="/staff/students"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-center"
          >
            View All Students
          </a>
          <a
            href="/staff/reports"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-center"
          >
            Generate Reports
          </a>
        </div>
      </div>
    </div>
  )
}