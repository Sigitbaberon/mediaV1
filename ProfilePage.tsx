
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { useTasks } from './contexts/TaskContext';
import { User, Task, ShopItem } from './contexts/types';
import { CoinIcon, BadgeIcon, UserBadge, EditIcon } from './components/icons/GenericIcons';
import { Avatar, AVATARS_MAP, AvatarId } from './components/icons/AvatarIcons';
import { ProfileBanner } from './components/icons/BannerIcons';
import { SocialPlatformIcon, EngagementTypeIcon } from './components/icons/IconMap';

const ProfilePage: React.FC = () => {
    const { username } = useParams<{ username: string }>();
    const navigate = useNavigate();
    const { 
        user: currentUser, 
        getUserByUsername, 
        transferCoins, 
        equipBadge, 
        equipBanner,
        showNotification, 
        consumeInventoryItem,
        updateUserProfile 
    } = useAuth();
    const { getAllTasks, boostTask } = useTasks();
    
    const [profileUser, setProfileUser] = useState<User | null>(null);
    const [isTransferModalOpen, setTransferModalOpen] = useState(false);
    const [isBoostModalOpen, setBoostModalOpen] = useState(false);
    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [selectedBoost, setSelectedBoost] = useState<ShopItem | null>(null);

    useEffect(() => {
        if (username) {
            const foundUser = getUserByUsername(username);
            if (foundUser) {
                setProfileUser(foundUser);
            } else {
                showNotification('Pengguna tidak ditemukan.', 'error');
                navigate('/dashboard');
            }
        }
    }, [username, getUserByUsername, navigate, showNotification, currentUser]); // Rerun if current user changes

    const tasksOwnedByProfileUser = useMemo(() => {
        if (!profileUser) return [];
        return getAllTasks().filter(task => task.creatorId === profileUser.id);
    }, [profileUser, getAllTasks]);

    if (!profileUser) {
        return <div className="text-center p-10">Memuat profil...</div>;
    }

    const isOwnProfile = currentUser?.id === profileUser.id;

    const handleEquipBadge = (badge: ShopItem) => {
        if(isOwnProfile) {
            const newBadge = currentUser?.equippedBadge === badge.icon ? null : badge.icon;
            equipBadge(newBadge);
        }
    };
    
    const handleEquipBanner = (banner: ShopItem) => {
        if(isOwnProfile) {
            const newBannerId = currentUser?.equippedBannerId === banner.id ? null : banner.id;
            equipBanner(newBannerId);
        }
    };
    
    const boostInventory = profileUser.inventory.filter(item => item.type === 'boost');
    const badgeInventory = profileUser.inventory.filter(item => item.type === 'badge');
    const bannerInventory = profileUser.inventory.filter(item => item.type === 'banner');

    return (
        <div className="space-y-8">
            <div className="bg-dark-card rounded-2xl shadow-lg border border-dark-surface overflow-hidden">
                <div className="relative h-48 md:h-64">
                    <ProfileBanner bannerId={profileUser.equippedBannerId} />
                    <div className="absolute -bottom-16 left-8">
                         <Avatar avatarId={profileUser.avatarId} className="w-32 h-32 md:w-40 md:h-40 rounded-full ring-8 ring-dark-card" />
                    </div>
                </div>
                <div className="pt-20 px-8 pb-8">
                    <div className="flex flex-col md:flex-row justify-between items-start">
                        <div className="flex items-center gap-3">
                             <h1 className="text-4xl font-extrabold text-white">{profileUser.username}</h1>
                             <UserBadge badge={profileUser.equippedBadge} className="text-2xl" />
                        </div>
                         {isOwnProfile ? (
                            <button onClick={() => setEditModalOpen(true)} className="w-full mt-4 md:mt-0 md:w-auto flex-shrink-0 px-6 py-3 font-bold text-white bg-dark-surface rounded-lg hover:bg-dark-surface/70 transition-colors flex items-center justify-center gap-2">
                               <EditIcon className="w-5 h-5" /> Edit Profil
                            </button>
                        ) : (
                            <button onClick={() => setTransferModalOpen(true)} className="w-full mt-4 md:mt-0 md:w-auto flex-shrink-0 px-6 py-3 font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg hover:opacity-90 transition-opacity">
                                Kirim Koin
                            </button>
                        )}
                    </div>
                     <p className="text-gray-400 mt-1">Level {profileUser.level}</p>
                </div>
            </div>

            {isOwnProfile && (
                <>
                    {badgeInventory.length > 0 && (
                         <div className="bg-dark-card p-6 rounded-2xl shadow-lg border border-dark-surface">
                             <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3"><BadgeIcon className="w-7 h-7" /> Inventaris Lencana</h2>
                             <div className="flex flex-wrap gap-4">
                                {badgeInventory.map(badge => (
                                    <button 
                                        key={badge.id}
                                        onClick={() => handleEquipBadge(badge)}
                                        className={`p-4 rounded-xl border-2 transition-all duration-300 ${currentUser?.equippedBadge === badge.icon ? 'border-brand-primary bg-brand-primary/20' : 'border-dark-surface bg-dark-surface/50 hover:border-brand-secondary/50'}`}
                                    >
                                        <div className="text-4xl">
                                            {badge.icon === '✔️' ? <UserBadge badge="✔️" /> : badge.icon}
                                        </div>
                                        <p className="text-xs font-semibold mt-2">{badge.name}</p>
                                    </button>
                                ))}
                             </div>
                         </div>
                    )}
                    {bannerInventory.length > 0 && (
                         <div className="bg-dark-card p-6 rounded-2xl shadow-lg border border-dark-surface">
                             <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">🖼️ Inventaris Banner</h2>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {bannerInventory.map(banner => (
                                    <button 
                                        key={banner.id}
                                        onClick={() => handleEquipBanner(banner)}
                                        className={`rounded-xl border-4 transition-all duration-300 relative overflow-hidden h-32 ${currentUser?.equippedBannerId === banner.id ? 'border-brand-primary' : 'border-transparent hover:border-brand-secondary/50'}`}
                                    >
                                        <ProfileBanner bannerId={banner.id} />
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                            <p className="font-bold text-white text-lg">{banner.name}</p>
                                        </div>
                                    </button>
                                ))}
                             </div>
                         </div>
                    )}
                     {boostInventory.length > 0 && (
                        <div className="bg-dark-card p-6 rounded-2xl shadow-lg border border-dark-surface">
                             <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">🚀 Inventaris Peningkat</h2>
                            <div className="flex flex-wrap gap-4">
                                {boostInventory.map((boost, index) => (
                                    <button
                                        key={`${boost.id}-${index}`}
                                        onClick={() => { setSelectedBoost(boost); setBoostModalOpen(true); }}
                                        className="p-4 rounded-xl border-2 border-dark-surface bg-dark-surface/50 hover:border-brand-secondary/50 transition-all text-left"
                                    >
                                        <div className="text-4xl">{boost.icon}</div>
                                        <p className="text-md font-bold mt-2">{boost.name}</p>
                                        <p className="text-xs text-gray-400">{boost.description}</p>
                                    </button>
                                ))}
                            </div>
                        </div>
                     )}
                </>
            )}
            
            <div className="bg-dark-card p-6 rounded-2xl shadow-lg border border-dark-surface">
                 <h2 className="text-2xl font-bold text-white mb-4">Tugas Aktif oleh {profileUser.username}</h2>
                  {tasksOwnedByProfileUser.length > 0 ? (
                     <div className="space-y-3">
                        {tasksOwnedByProfileUser.map(task => (
                            <div key={task.id} className="flex items-center justify-between p-4 bg-dark-surface rounded-lg">
                                <div className="flex items-center space-x-4 min-w-0">
                                    <SocialPlatformIcon platform={task.platform} className="w-8 h-8"/>
                                    <EngagementTypeIcon type={task.engagementType} className="w-6 h-6 text-gray-400"/>
                                    <div className="min-w-0">
                                        <p className="font-bold text-white truncate">Tugas {task.engagementType}</p>
                                        <p className="text-xs text-gray-400">{task.completed} / {task.quantity} selesai</p>
                                    </div>
                                </div>
                                <Link to="/find-tasks" className="px-4 py-2 text-sm font-medium text-white bg-brand-primary rounded-lg hover:bg-brand-secondary">
                                    Lihat
                                </Link>
                            </div>
                        ))}
                     </div>
                ) : (
                    <div className="text-center py-12 border-2 border-dashed border-dark-surface rounded-lg">
                        <p className="text-gray-400">{profileUser.username} tidak memiliki tugas aktif saat ini.</p>
                    </div>
                )}
            </div>

            {isTransferModalOpen && 
                <CoinTransferModal 
                    recipient={profileUser} 
                    onClose={() => setTransferModalOpen(false)}
                    onTransfer={(amount) => {
                        const error = transferCoins(profileUser.username, amount);
                        if (error) {
                            showNotification(error, 'error');
                        } else {
                            setTransferModalOpen(false);
                        }
                    }}
                />
            }
            {isBoostModalOpen && selectedBoost &&
                <BoostTaskModal
                    onClose={() => setBoostModalOpen(false)}
                    tasks={tasksOwnedByProfileUser}
                    onBoost={(taskId) => {
                        consumeInventoryItem(selectedBoost.id);
                        boostTask(taskId);
                        setBoostModalOpen(false);
                        showNotification('Tugas berhasil ditingkatkan!', 'success');
                    }}
                />
            }
            {isEditModalOpen && isOwnProfile && currentUser &&
                <EditProfileModal
                    user={currentUser}
                    onClose={() => setEditModalOpen(false)}
                    onSave={async (data) => {
                        const error = await updateUserProfile(data);
                        if (error) {
                            return error;
                        } else {
                            if (data.username && data.username !== currentUser.username) {
                                navigate(`/profile/${data.username}`, { replace: true });
                            }
                            setEditModalOpen(false);
                            return null;
                        }
                    }}
                />
            }
        </div>
    );
};


const EditProfileModal: React.FC<{ user: User; onClose: () => void; onSave: (data: { username?: string, password?: string, avatarId?: string }) => Promise<string | null>; }> = ({ user, onClose, onSave }) => {
    const [username, setUsername] = useState(user.username);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [selectedAvatar, setSelectedAvatar] = useState(user.avatarId);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSave = async () => {
        setError(null);
        if (password && password !== confirmPassword) {
            setError("Kata sandi tidak cocok.");
            return;
        }

        const dataToUpdate: { username?: string, password?: string, avatarId?: string } = {};
        if (username !== user.username) dataToUpdate.username = username;
        if (password) dataToUpdate.password = password;
        if (selectedAvatar !== user.avatarId) dataToUpdate.avatarId = selectedAvatar;

        if (Object.keys(dataToUpdate).length === 0) {
            onClose();
            return;
        }
        
        setIsLoading(true);
        const saveError = await onSave(dataToUpdate);
        if (saveError) {
            setError(saveError);
        }
        setIsLoading(false);
    };

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100]" onClick={onClose}>
            <div className="bg-dark-card p-8 rounded-2xl shadow-2xl border border-dark-surface w-full max-w-2xl mx-4" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-white mb-6">Edit Profil</h2>
                {error && <div className="bg-red-500/20 text-red-300 p-3 rounded-md mb-4 text-center">{error}</div>}
                
                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
                     <div>
                        <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-2">Nama Pengguna</label>
                        <input id="username" value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-dark-surface border-dark-surface rounded-md p-3" />
                    </div>
                    
                    <div>
                         <label className="block text-sm font-medium text-gray-300 mb-2">Pilih Avatar</label>
                         <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-7 gap-4">
                            {Object.entries(AVATARS_MAP).map(([id, { component: AvatarComp }]) => (
                                <button key={id} onClick={() => setSelectedAvatar(id)} className={`p-2 rounded-full transition-all duration-200 ${selectedAvatar === id ? 'ring-2 ring-brand-primary' : 'hover:ring-2 ring-brand-secondary/50'}`}>
                                    <AvatarComp />
                                </button>
                            ))}
                         </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                           <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">Kata Sandi Baru (Opsional)</label>
                           <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-dark-surface border-dark-surface rounded-md p-3" />
                        </div>
                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">Konfirmasi Kata Sandi</label>
                            <input id="confirmPassword" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full bg-dark-surface border-dark-surface rounded-md p-3" />
                        </div>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-6 mt-4 border-t border-dark-surface">
                    <button onClick={onClose} className="w-full py-3 px-4 font-semibold text-gray-300 bg-dark-surface rounded-lg hover:bg-dark-surface/70 transition-colors">Batal</button>
                    <button onClick={handleSave} disabled={isLoading} className="w-full py-3 px-4 font-bold text-white bg-brand-primary rounded-lg hover:bg-brand-secondary transition-colors disabled:opacity-50">
                        {isLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const CoinTransferModal: React.FC<{ recipient: User; onClose: () => void; onTransfer: (amount: number) => void; }> = ({ recipient, onClose, onTransfer }) => {
    const [amount, setAmount] = useState(0);
    const { user } = useAuth();
    const fee = Math.ceil(amount * 0.05);
    const total = amount + fee;
    const canAfford = user && user.coins >= total;

    const handleTransfer = () => {
        if (canAfford && amount > 0) {
            onTransfer(amount);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100]" onClick={onClose}>
            <div className="bg-dark-card p-8 rounded-2xl shadow-2xl border border-dark-surface w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-white mb-2">Transfer Koin</h2>
                <p className="text-gray-400 mb-6">Kirim koin ke <span className="font-bold text-white">{recipient.username}</span></p>
                
                <div className="space-y-4">
                    <div>
                        <label htmlFor="amount" className="block text-sm font-medium text-gray-300 mb-2">Jumlah</label>
                        <div className="relative">
                             <input 
                                type="number" 
                                id="amount" 
                                value={amount === 0 ? '' : amount} 
                                onChange={e => setAmount(Math.max(0, parseInt(e.target.value) || 0))} 
                                className="w-full bg-dark-surface border-dark-surface rounded-md p-3 pr-16"
                                placeholder="0"
                            />
                            <CoinIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-accent-gold"/>
                        </div>
                    </div>
                    <div className="bg-dark-surface/50 p-4 rounded-lg text-sm space-y-1">
                        <div className="flex justify-between"><span className="text-gray-400">Biaya Transfer (5%):</span> <span>{fee.toLocaleString('id-ID')} koin</span></div>
                        <div className="flex justify-between font-bold text-lg"><span className="text-white">Total Debit:</span> <span className="text-accent-gold">{total.toLocaleString('id-ID')} koin</span></div>
                    </div>
                    {!canAfford && amount > 0 && <p className="text-red-400 text-sm text-center">Saldo Anda tidak mencukupi.</p>}
                </div>
                 <div className="flex flex-col sm:flex-row gap-4 pt-6">
                    <button onClick={onClose} className="w-full py-3 px-4 font-semibold text-gray-300 bg-dark-surface rounded-lg hover:bg-dark-surface/70 transition-colors">Batal</button>
                    <button onClick={handleTransfer} disabled={!canAfford || amount <= 0} className="w-full py-3 px-4 font-bold text-white bg-brand-primary rounded-lg hover:bg-brand-secondary transition-colors disabled:opacity-50">Kirim</button>
                </div>
            </div>
        </div>
    );
};

const BoostTaskModal: React.FC<{ tasks: Task[], onClose: () => void, onBoost: (taskId: string) => void }> = ({ tasks, onClose, onBoost }) => {
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

    const activeTasks = tasks.filter(t => t.completed < t.quantity);

    const handleBoost = () => {
        if (selectedTaskId) {
            onBoost(selectedTaskId);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100]" onClick={onClose}>
            <div className="bg-dark-card p-8 rounded-2xl shadow-2xl border border-dark-surface w-full max-w-lg mx-4" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-white mb-2">Gunakan Peningkat Tugas</h2>
                <p className="text-gray-400 mb-6">Pilih tugas yang ingin Anda dorong ke puncak daftar.</p>
                
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                    {activeTasks.length > 0 ? activeTasks.map(task => (
                        <button 
                            key={task.id}
                            onClick={() => setSelectedTaskId(task.id)}
                            className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 ${selectedTaskId === task.id ? 'border-brand-primary bg-brand-primary/10' : 'border-dark-surface bg-dark-surface/50 hover:border-brand-secondary/50'}`}
                        >
                            <p className="font-bold">{task.engagementType} di {task.platform}</p>
                            <p className="text-xs text-gray-400 truncate">{task.url}</p>
                        </button>
                    )) : (
                        <p className="text-center text-gray-400 py-8">Anda tidak memiliki tugas aktif untuk ditingkatkan.</p>
                    )}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-6 mt-4 border-t border-dark-surface">
                    <button onClick={onClose} className="w-full py-3 px-4 font-semibold text-gray-300 bg-dark-surface rounded-lg hover:bg-dark-surface/70 transition-colors">Batal</button>
                    <button onClick={handleBoost} disabled={!selectedTaskId} className="w-full py-3 px-4 font-bold text-white bg-brand-primary rounded-lg hover:bg-brand-secondary transition-colors disabled:opacity-50">Tingkatkan Tugas</button>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;