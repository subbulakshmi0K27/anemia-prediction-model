"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import ProtectedRoute from "@/components/auth/protected-route"
import { ArrowLeft, User, Shield, Trash2, Lock, X, AlertTriangle } from "lucide-react"
import Link from "next/link"

function ProfileContent() {
  const { user, updateProfile, logout } = useAuth()
  const router = useRouter()
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  
  // Password change modal state
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  
  // Delete account modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    if (user) {
      setName(user.name || '')
      setEmail(user.email || '')
    }
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      await updateProfile({ name, email })
      setSuccess('Profile updated successfully!')
    } catch (err: any) {
      setError(err || 'Failed to update profile. Please try again.')
      console.error('Profile update error:', err)
    } finally {
      setIsLoading(false)
    }
  }
  
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')
    
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match')
      return
    }
    
    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters')
      return
    }
    
    setPasswordLoading(true)
    
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:5000/api/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      })
      
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to change password')
      }
      
      setPasswordSuccess('Password changed successfully!')
      setTimeout(() => {
        setShowPasswordModal(false)
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setPasswordSuccess('')
      }, 2000)
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Failed to change password')
    } finally {
      setPasswordLoading(false)
    }
  }
  
  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setDeleteError('')
    
    if (deleteConfirm !== 'DELETE') {
      setDeleteError('Please type DELETE to confirm')
      return
    }
    
    setDeleteLoading(true)
    
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:5000/api/delete-account', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete account')
      }
      
      // Logout and redirect
      logout()
      router.push('/')
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete account')
      setDeleteLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a14] via-[#0d1117] to-[#0a0a10] text-white selection:bg-primary/30">
      <div className="flex-1 py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          {/* Back Button */}
          <div className="flex justify-start mb-8">
            <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-xl hover:bg-primary/20 hover:border-primary transition-all group">
              <ArrowLeft className="w-4 h-4 text-primary group-hover:text-white transition-colors" />
              <span className="text-[10px] font-mono font-bold text-primary group-hover:text-white uppercase tracking-widest">Back</span>
            </Link>
          </div>
          
          {/* Header */}
          <div className="mb-10">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-primary/10 backdrop-blur-md rounded-full border border-primary/30 shadow-[0_0_20px_rgba(45,212,191,0.2)] mb-4">
              <User className="w-4 h-4 text-primary" />
              <span className="text-[10px] font-mono font-bold text-primary uppercase tracking-[0.2em]">User Profile</span>
            </div>
            <h1 className="text-5xl font-black tracking-tighter uppercase mb-2">
              Profile <span className="text-primary italic">Settings</span>
            </h1>
            <p className="text-white/60 text-sm font-mono uppercase tracking-widest">
              Update your account information
            </p>
          </div>

          <Card className="glass-dark border-white/10 bg-white/[0.02]">
            <CardHeader>
              <CardTitle className="text-xl font-black uppercase tracking-widest flex items-center gap-3 text-white">
                <span className="w-1.5 h-6 bg-primary rounded-full shadow-[0_0_10px_rgba(45,212,191,0.5)]"></span>
                Personal Information
              </CardTitle>
              <CardDescription className="text-white/40 font-mono text-[10px] uppercase tracking-widest">
                Update your personal details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 mb-4">
                    <p className="text-sm text-rose-400 font-mono">{error}</p>
                  </div>
                )}
                
                {success && (
                  <div className="bg-primary/10 border border-primary/30 rounded-xl p-4 mb-4">
                    <p className="text-sm text-primary font-mono">{success}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="name" className="text-[10px] font-mono font-bold text-white/60 uppercase tracking-widest">Full Name</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-2 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-primary/50 focus:ring-primary/20"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-[10px] font-mono font-bold text-white/60 uppercase tracking-widest">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      disabled
                      className="mt-2 bg-white/5 border-white/10 text-white/50 placeholder:text-white/30"
                    />
                    <p className="text-xs text-white/40 mt-2 font-mono">Contact support to change your email</p>
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    className="h-12 px-6 rounded-xl bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 text-white/70 hover:text-white font-mono text-[10px] uppercase tracking-widest"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="h-12 px-6 rounded-xl bg-primary/20 border border-primary/40 hover:bg-primary/30 hover:border-primary text-primary hover:text-white font-black text-[10px] uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(45,212,191,0.2)]"
                  >
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="mt-6 glass-dark border-white/10 bg-white/[0.02]">
            <CardHeader>
              <CardTitle className="text-xl font-black uppercase tracking-widest flex items-center gap-3 text-white">
                <span className="w-1.5 h-6 bg-primary rounded-full shadow-[0_0_10px_rgba(45,212,191,0.5)]"></span>
                Account
              </CardTitle>
              <CardDescription className="text-white/40 font-mono text-[10px] uppercase tracking-widest">
                Manage your account settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-white/10 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 border border-primary/30 rounded-lg flex items-center justify-center">
                    <Lock className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">Change Password</h3>
                    <p className="text-sm text-white/50 font-mono text-[10px] uppercase">Update your password regularly</p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => setShowPasswordModal(true)}
                  className="h-10 px-4 rounded-lg bg-white/5 border-white/10 hover:bg-primary/10 hover:border-primary/30 text-white/70 hover:text-primary font-mono text-[10px] uppercase tracking-widest transition-all"
                >
                  Change Password
                </Button>
              </div>
              <div className="flex items-center justify-between p-4 border border-rose-500/20 rounded-xl bg-rose-500/[0.02] hover:bg-rose-500/[0.04] transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-rose-500/10 border border-rose-500/30 rounded-lg flex items-center justify-center">
                    <Trash2 className="w-4 h-4 text-rose-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-rose-400 text-sm">Delete Account</h3>
                    <p className="text-sm text-rose-400/50 font-mono text-[10px] uppercase">Permanently delete all data</p>
                  </div>
                </div>
                <Button 
                  variant="destructive"
                  onClick={() => setShowDeleteModal(true)}
                  className="h-10 px-4 rounded-lg bg-rose-500/20 border border-rose-500/40 hover:bg-rose-500/30 hover:border-rose-500 text-rose-400 hover:text-white font-mono text-[10px] uppercase tracking-widest transition-all"
                >
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
          
          {/* Footer Disclaimer */}
          <div className="mt-12 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full">
              <Shield className="w-3 h-3 text-primary/60" />
              <p className="text-[10px] font-mono text-white/40 uppercase tracking-[0.2em]">
                Secure Profile Management
              </p>
            </div>
          </div>
          
          {/* Change Password Modal */}
          {showPasswordModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
              <div className="glass-dark border border-white/10 rounded-2xl p-8 max-w-md w-full space-y-6 relative">
                <button 
                  onClick={() => setShowPasswordModal(false)}
                  className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-white/60" />
                </button>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 border border-primary/30 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-6 h-6 text-primary" />
                  </div>
                  <h2 className="text-xl font-black uppercase tracking-widest text-white mb-2">Change Password</h2>
                  <p className="text-white/50 text-sm">Update your account password</p>
                </div>
                
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  {passwordError && (
                    <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3">
                      <p className="text-sm text-rose-400 font-mono text-center">{passwordError}</p>
                    </div>
                  )}
                  {passwordSuccess && (
                    <div className="bg-primary/10 border border-primary/30 rounded-xl p-3">
                      <p className="text-sm text-primary font-mono text-center">{passwordSuccess}</p>
                    </div>
                  )}
                  
                  <div>
                    <Label className="text-[10px] font-mono font-bold text-white/60 uppercase tracking-widest">Current Password</Label>
                    <Input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="mt-2 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-primary/50"
                      placeholder="Enter current password"
                    />
                  </div>
                  <div>
                    <Label className="text-[10px] font-mono font-bold text-white/60 uppercase tracking-widest">New Password</Label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="mt-2 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-primary/50"
                      placeholder="Enter new password"
                    />
                  </div>
                  <div>
                    <Label className="text-[10px] font-mono font-bold text-white/60 uppercase tracking-widest">Confirm New Password</Label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="mt-2 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-primary/50"
                      placeholder="Confirm new password"
                    />
                  </div>
                  
                  <div className="flex gap-4 pt-4">
                    <Button
                      type="button"
                      onClick={() => setShowPasswordModal(false)}
                      className="flex-1 h-12 rounded-xl bg-white/5 border-white/10 hover:bg-white/10 text-white/70 hover:text-white font-mono text-[10px] uppercase tracking-widest"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={passwordLoading}
                      className="flex-1 h-12 rounded-xl bg-primary/20 border border-primary/40 hover:bg-primary/30 hover:border-primary text-primary hover:text-white font-black text-[10px] uppercase tracking-widest shadow-[0_0_20px_rgba(45,212,191,0.2)]"
                    >
                      {passwordLoading ? 'Changing...' : 'Change Password'}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}
          
          {/* Delete Account Modal */}
          {showDeleteModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
              <div className="glass-dark border border-rose-500/20 rounded-2xl p-8 max-w-md w-full space-y-6 relative">
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-white/60" />
                </button>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="w-6 h-6 text-rose-400" />
                  </div>
                  <h2 className="text-xl font-black uppercase tracking-widest text-rose-400 mb-2">Delete Account</h2>
                  <p className="text-white/50 text-sm">This action cannot be undone</p>
                </div>
                
                <form onSubmit={handleDeleteAccount} className="space-y-4">
                  {deleteError && (
                    <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3">
                      <p className="text-sm text-rose-400 font-mono text-center">{deleteError}</p>
                    </div>
                  )}
                  
                  <div className="bg-rose-500/5 border border-rose-500/20 rounded-xl p-4">
                    <p className="text-white/60 text-sm mb-2">Type <span className="text-rose-400 font-bold">DELETE</span> to confirm:</p>
                    <Input
                      type="text"
                      value={deleteConfirm}
                      onChange={(e) => setDeleteConfirm(e.target.value)}
                      className="bg-white/5 border-rose-500/30 text-white placeholder:text-white/30 focus:border-rose-500/50"
                      placeholder="Type DELETE here"
                    />
                  </div>
                  
                  <div className="flex gap-4 pt-4">
                    <Button
                      type="button"
                      onClick={() => setShowDeleteModal(false)}
                      className="flex-1 h-12 rounded-xl bg-white/5 border-white/10 hover:bg-white/10 text-white/70 hover:text-white font-mono text-[10px] uppercase tracking-widest"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={deleteLoading || deleteConfirm !== 'DELETE'}
                      className="flex-1 h-12 rounded-xl bg-rose-500/20 border border-rose-500/40 hover:bg-rose-500/30 hover:border-rose-500 text-rose-400 hover:text-white font-black text-[10px] uppercase tracking-widest disabled:opacity-50"
                    >
                      {deleteLoading ? 'Deleting...' : 'Delete Account'}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  )
}
