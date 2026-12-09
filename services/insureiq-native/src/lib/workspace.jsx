import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';

const WorkspaceContext = createContext(null);

const PRIMARY_ROLES = ['admin', 'manager', 'agent'];

export function WorkspaceProvider({ children }) {
  const { user, checkUserAuth } = useAuth();
  const [agency, setAgency] = useState(null);
  const [members, setMembers] = useState([]);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const requestVersion = useRef(0);

  const agencyId = user?.agency_id || user?.data?.agency_id || '';
  const seatRole = user?.seat_role || user?.data?.seat_role || 'agent';
  const seatType = user?.seat_type || user?.data?.seat_type || 'user';
  // Workspace administration is bound to the verified Core seat.
  // Agency permissions come from the agency seat or exact owning user.
  const currentAgencyVerified=Boolean(agencyId&&agency?.id===agencyId&&user?.id);
  const isAdmin=currentAgencyVerified&&(seatRole==='admin'||agency.owner_user_id===user.id);

  const load=useCallback(async()=>{
    const version=++requestVersion.current;
    // Clear every prior account's tenant data before beginning a new lookup.
    setLoading(true);setAgency(null);setSeats([]);setMembers([]);
    if(!agencyId||!user?.id){setLoading(false);return}
    try{
      const verifiedAgency=await base44.entities.Agency.get(agencyId).catch(()=>null);
      if(version!==requestVersion.current)return;
      if(!verifiedAgency||verifiedAgency.id!==agencyId){setLoading(false);return}
      const [seatPage,memberPage]=await Promise.all([
        base44.entities.Seat.filter({agency_id:agencyId},{sort:'order',limit:200}).catch(()=>null),
        (seatRole==='admin'||verifiedAgency.owner_user_id===user.id)
          ?base44.entities.User.filter({agency_id:agencyId},{limit:200}).catch(()=>null)
          :Promise.resolve(null)
      ]);
      if(version!==requestVersion.current)return;
      setAgency(verifiedAgency);
      setSeats(seatPage?.items||[]);
      setMembers(memberPage?.items?.filter(u=>(u.agency_id||u.data?.agency_id)===agencyId)||[user]);
    }finally{if(version===requestVersion.current)setLoading(false)}
  },[agencyId,user?.id,seatRole]);

  useEffect(()=>{
    load().catch(()=>{if(requestVersion.current)setLoading(false)});
    return ()=>{requestVersion.current+=1};
  },[load]);

  const primarySeats = seats.filter((seat) => seat.seat_type === 'primary');
  const assistantSeats = seats.filter((seat) => seat.seat_role === 'assistant');
  const orgSeats = seats.filter((seat) => seat.seat_type === 'org');
  const openSeats = seats.filter((seat) => seat.status === 'open');
  const orgType = agency?.org_type || 'individual';
  const isTeam = orgType === 'team';

  const value = {
    user,
    agency,
    members,
    seats,
    loading,
    agencyId,
    seatRole,
    seatType,
    isAdmin,
    orgType,
    isTeam,
    primarySeats,
    assistantSeats,
    orgSeats,
    openSeats,
    superAssistantUnlocked: primarySeats.length > 3,
    complianceAvailable: isTeam && primarySeats.length > 2,
    canManageLeads: currentAgencyVerified && (isAdmin || seatRole === 'manager'),
    canEditKnowledge: isAdmin,
    isAssistant: seatType === 'assistant',
    isProducer: currentAgencyVerified && PRIMARY_ROLES.includes(seatRole),
    reload: load,
    refreshUser: checkUserAuth,
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}