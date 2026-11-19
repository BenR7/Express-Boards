<?php

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


class Post extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'post',
    ];


    // Each post belongs to one user
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
