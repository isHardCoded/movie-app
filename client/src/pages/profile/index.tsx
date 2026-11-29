import { USER_SERVICE } from '@/services/user'
import { type UserResponse } from '@/types/user'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

export function ProfilePage() {
	const [user, setUser] = useState<UserResponse | null>(null)
	const { id } = useParams()

	useEffect(() => {
		async function getUser() {
			const data = await USER_SERVICE.getById(Number(id))
			setUser(data)
		}

		getUser()
	}, [id])

	if (!user) {
		return <div>Пользователь не найден</div>
	}

	return <div>{user.firstName}</div>
}
