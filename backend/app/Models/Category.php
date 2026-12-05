<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

#[Fillable(['name', 'slug'])]
class Category extends Model
{
    use HasFactory;

    public function courses(): HasMany
    {
        return $this->hasMany(Course::class);
    }

    /**
     * Find an existing category by name (case-insensitive) or create it.
     */
    public static function resolveByName(string $name): self
    {
        $trimmed = trim($name);
        $slug = Str::slug($trimmed);

        return self::firstOrCreate(
            ['slug' => $slug],
            ['name' => $trimmed]
        );
    }
}
