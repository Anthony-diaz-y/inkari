import { Table, Column, Model, DataType, AllowNull } from 'sequelize-typescript';

@Table({ tableName: 'ai_suggestions' })
class AISuggestion extends Model {
	@AllowNull(false)
	@Column(DataType.JSONB)
	declare content: any;

	@Column(DataType.DATE)
	declare expiresAt: Date;
}

export default AISuggestion;
