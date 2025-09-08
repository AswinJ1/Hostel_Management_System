import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'

// Extend the User type to include role
declare module 'next-auth' {
  interface User {
    role: string
  }
}

export default async function StudentDashboard() {
  const session = await auth()
  
  if (!session || !session.user || !['STUDENT', 'TEAMLEAD'].includes(session.user.role)) {
    redirect('/login/student')
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      student: true,
      teamlead: {
        include: { students: { include: { user: true } } }
      }
    }
  })

  const isTeamLead = session.user.role === 'TEAMLEAD'

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">
          {isTeamLead ? 'Team Lead' : 'Student'} Dashboard
        </h1>
        {isTeamLead && (
          <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium">
            Team Leader
          </span>
        )}
      </div>

      {/* Profile Information */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Profile Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-500">Name</label>
            <p className="font-medium">{user?.name}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Email</label>
            <p className="font-medium">{user?.email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Club</label>
            <p className="font-medium">
              {user?.student?.clubName || user?.teamlead?.clubName}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Hostel</label>
            <p className="font-medium">
              {user?.student?.hostelName || user?.teamlead?.hostelName}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Room</label>
            <p className="font-medium">
              {user?.student?.roomNo || user?.teamlead?.roomNo}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Phone</label>
            <p className="font-medium">
              {user?.student?.phone || user?.teamlead?.phone}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/student/stayback-request"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-center"
          >
            Request Stayback
          </a>
          <a
            href="/student/requests"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-center"
          >
            View My Requests
          </a>
          {isTeamLead && (
            <a
              href="/student/team-approvals"
              className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700 text-center"
            >
              Team Approvals
            </a>
          )}
        </div>
      </div>

      {/* Team Members (for Team Leads) */}
      {isTeamLead && user?.teamlead?.students && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Team Members</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Room
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Phone
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {user.teamlead.students.map((student: any) => (
                  <tr key={student.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {student.user.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.roomNo}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.phone}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}